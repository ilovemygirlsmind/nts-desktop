import { type AppUpdater, autoUpdater } from "electron-updater"

/**
 * Keeps the Windows app up to date from its releases on GitHub (see "publish"
 * in electron-builder.yml). A new version downloads by itself, and goes in
 * when the app quits or from the menu. macOS only lets signed apps do this.
 */

// Leave the app to start first, then look a few times a day.
const FIRST_CHECK_MS = 15 * 1000
const CHECK_MS = 4 * 60 * 60 * 1000

type State = "idle" | "checking" | "downloading" | "ready"

type Handlers = {
	/** Shows a message, and what clicking it does, if anything. */
	notify: (message: string, onClick?: () => void) => void
	/** The app is about to quit to install the update. */
	onRestart: () => void
}

export class Updates {
	updater: AppUpdater = autoUpdater
	handlers: Handlers
	state: State = "idle"
	/** The version on its way, or ready to install. */
	version: string | null = null
	/** Whether the user asked, and so wants to hear how it went. */
	asked = false
	/** Whether to install as soon as the download is done. */
	wanted = false

	constructor(handlers: Handlers) {
		this.handlers = handlers
		this.updater.logger = null
		this.updater.autoDownload = true
		this.updater.autoInstallOnAppQuit = true

		this.updater.on("update-available", (info) => {
			this.state = "downloading"
			this.version = info.version
			this.answer(
				`Downloading NTS Sidekick ${info.version}. Click here to install it and restart as soon as it's ready.`,
				() => this.install(),
			)
		})
		this.updater.on("update-not-available", (info) => {
			this.state = "idle"
			this.wanted = false
			this.answer(`You have the latest version of NTS Sidekick (${info.version})`)
		})
		this.updater.on("update-downloaded", (info) => {
			this.state = "ready"
			this.version = info.version
			this.asked = false
			if (this.wanted) {
				this.restart()
				return
			}
			this.handlers.notify(
				`NTS Sidekick ${info.version} is ready. Click here to install it and restart, or it installs when you quit.`,
				() => this.install(),
			)
		})
		this.updater.on("error", (err) => {
			// Offline, or no release yet: try again at the next check.
			console.warn("Could not update:", err.message)
			const failed = this.wanted || this.asked
			this.state = "idle"
			this.version = null
			this.wanted = false
			this.asked = false
			if (failed) {
				this.handlers.notify("Could not update NTS Sidekick. Try again later.")
			}
		})
	}

	start() {
		setTimeout(() => void this.check(), FIRST_CHECK_MS)
		setInterval(() => void this.check(), CHECK_MS)
	}

	async check(asked = false) {
		if (this.state !== "idle") {
			return
		}
		this.asked = asked
		this.state = "checking"
		try {
			await this.updater.checkForUpdates()
		} catch {
			// Already handled by the "error" event.
		}
	}

	/** One click to update: restarts now, or once the download is done. */
	install() {
		if (this.state === "ready") {
			this.restart()
			return
		}
		this.wanted = true
		// From an old notification, after a download that failed.
		void this.check(true)
	}

	/** Installs the downloaded update and opens the app again. */
	restart() {
		this.handlers.onRestart()
		this.updater.quitAndInstall(true, true)
	}

	/** Tells the user, once, if they asked. */
	answer(message: string, onClick?: () => void) {
		if (this.asked) {
			this.asked = false
			this.handlers.notify(message, onClick)
		}
	}

	/** The menu item: what's happening, or what can be done. */
	menuItem(): { label: string; enabled: boolean; click: () => void } {
		switch (this.state) {
			case "ready":
				return {
					label: `Restart to Update to ${this.version}`,
					enabled: true,
					click: () => this.restart(),
				}
			case "downloading":
				return {
					label: this.wanted
						? `Downloading ${this.version}, Then Restarting...`
						: `Restart When ${this.version} Is Downloaded`,
					enabled: !this.wanted,
					click: () => this.install(),
				}
			default:
				return {
					label: "Check for Updates",
					enabled: this.state === "idle",
					click: () => void this.check(true),
				}
		}
	}
}

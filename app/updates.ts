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
	notify: (message: string) => void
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

	constructor(handlers: Handlers) {
		this.handlers = handlers
		this.updater.logger = null
		this.updater.autoDownload = true
		this.updater.autoInstallOnAppQuit = true

		this.updater.on("update-available", (info) => {
			this.state = "downloading"
			this.version = info.version
			this.answer(`Downloading NTS Desktop ${info.version}`)
		})
		this.updater.on("update-not-available", (info) => {
			this.state = "idle"
			this.answer(`You have the latest version of NTS Desktop (${info.version})`)
		})
		this.updater.on("update-downloaded", (info) => {
			this.state = "ready"
			this.version = info.version
			this.asked = false
			this.handlers.notify(
				`NTS Desktop ${info.version} is ready. It installs when you quit, or pick Restart to Update from the NTS menu.`,
			)
		})
		this.updater.on("error", (err) => {
			// Offline, or no release yet: try again at the next check.
			console.warn("Could not update:", err.message)
			this.state = "idle"
			this.version = null
			this.answer("Could not check for updates. Try again later.")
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

	/** Installs the downloaded update and opens the app again. */
	restart() {
		this.handlers.onRestart()
		this.updater.quitAndInstall(true, true)
	}

	/** Tells the user, once, if they asked. */
	answer(message: string) {
		if (this.asked) {
			this.asked = false
			this.handlers.notify(message)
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
					label: `Downloading ${this.version}...`,
					enabled: false,
					click: () => {},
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

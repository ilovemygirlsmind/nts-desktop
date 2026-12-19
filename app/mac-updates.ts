import { net, app, shell } from "electron"

/**
 * Tells Mac users about new versions. macOS only lets apps signed by an Apple
 * developer update themselves (see updates.ts for Windows), so this one opens
 * the download, and the user drags the new app over the old one.
 */

const REPO = "ilovemygirlsmind/nts-sidekick"
const LATEST = `https://api.github.com/repos/${REPO}/releases/latest`

// Leave the app to start first, then look a few times a day.
const FIRST_CHECK_MS = 15 * 1000
const CHECK_MS = 4 * 60 * 60 * 1000

type Release = {
	tag_name: string
	assets: { name: string; browser_download_url: string }[]
}

type Update = { version: string; url: string }

type Notify = (message: string, onClick?: () => void) => void

export class MacUpdates {
	notify: Notify
	checking = false
	/** The newer version there is, if any. */
	update: Update | null = null

	constructor(notify: Notify) {
		this.notify = notify
	}

	start() {
		setTimeout(() => void this.check(), FIRST_CHECK_MS)
		setInterval(() => void this.check(), CHECK_MS)
	}

	/** Looks for a new version, and says how it went if the user asked. */
	async check(asked = false) {
		if (this.checking) {
			return
		}
		this.checking = true
		try {
			const known = this.update?.version
			this.update = await findUpdate(app.getVersion())
			if (this.update && (asked || this.update.version !== known)) {
				// Once for every version, not at every check.
				this.notify(
					`NTS Sidekick ${this.update.version} is out. Click here to download it, then drag it to Applications to replace this one.`,
					() => this.download(),
				)
			} else if (asked) {
				this.notify(
					`You have the latest version of NTS Sidekick (${app.getVersion()})`,
				)
			}
		} catch (err) {
			// Offline, most likely: try again at the next check.
			console.warn("Could not check for updates:", err)
			if (asked) {
				this.notify("Could not check for updates. Try again later.")
			}
		} finally {
			this.checking = false
		}
	}

	download() {
		if (this.update) {
			void shell.openExternal(this.update.url)
		}
	}

	/** The menu item: the new version, or a way to look for one. */
	menuItem(): { label: string; enabled: boolean; click: () => void } {
		if (this.update) {
			return {
				label: `Download Version ${this.update.version}...`,
				enabled: true,
				click: () => this.download(),
			}
		}
		return {
			label: "Check for Updates",
			enabled: !this.checking,
			click: () => void this.check(true),
		}
	}
}

/** The latest release, if it's newer than this version and has a Mac download. */
async function findUpdate(current: string): Promise<Update | null> {
	const res = await net.fetch(LATEST, {
		headers: { accept: "application/vnd.github+json" },
	})
	if (!res.ok) {
		throw new Error(`GitHub answered ${res.status}`)
	}
	const release = (await res.json()) as Release
	const version = release.tag_name.replace(/^v/, "")
	const dmg = release.assets.find((asset) => asset.name.endsWith(".dmg"))
	if (!dmg || !isNewer(version, current)) {
		return null
	}
	return { version, url: dmg.browser_download_url }
}

function isNewer(version: string, current: string): boolean {
	return version.localeCompare(current, "en", { numeric: true }) > 0
}

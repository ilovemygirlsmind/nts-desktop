import { promises as fs } from "node:fs"
import path from "node:path"
import { app } from "electron"

export type Preferences = {
	volume: number
	/** The alias of the last selected Infinite Mixtape. */
	mixtape?: string
	/** Show the one-click NTS 1 and NTS 2 buttons in the menu bar. */
	menuBarButtons?: boolean
	/** Show a notification when the playing live channel starts a new song. */
	notifySongs?: boolean
	/** Show the playing live channel's current song next to the menu bar logo. */
	menuBarSong?: boolean
}

const defaults = {
	volume: 0.8,
}

const filename = path.join(app.getPath("userData"), "preferences.json")

export async function read(): Promise<Preferences> {
	try {
		const content = await fs.readFile(filename, "utf-8")
		return JSON.parse(content)
	} catch (err) {
		return defaults
	}
}

export async function write(preferences: Preferences): Promise<void> {
	const content = JSON.stringify(preferences)
	await fs.writeFile(filename, content)
}

export async function clear(): Promise<void> {
	await fs.unlink(filename)
}

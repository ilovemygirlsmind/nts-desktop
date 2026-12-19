import { promises as fs } from "node:fs"
import path from "node:path"
import { app } from "electron"

import type { StripPlace } from "./song-strip"
import type { TrackService } from "./track-services"

export type Preferences = {
	volume: number
	/** The alias of the last selected Infinite Mixtape. */
	mixtape?: string
	/** Show the one-click NTS 1 and NTS 2 buttons in the menu bar. */
	menuBarButtons?: boolean
	/** Windows: those buttons, and one for the mixtape, are below the song instead. */
	stripButtons?: boolean
	/** Draw the buttons and the mixtape's disc without red or mixtape colours. */
	colorless?: boolean
	/** Show a notification when the playing live channel starts a new song. */
	notifySongs?: boolean
	/** Show the playing live channel's current song next to the menu bar logo. */
	menuBarSong?: boolean
	/** Line up the menu bar song's artist and title on the left or right (default). */
	songAlign?: "left" | "right"
	/** Cut a long artist or title short with "…" in the menu bar. */
	songShorten?: boolean
	/** How the menu bar song is set: two lines in NTS caps (default), two lines, or one line. */
	songStyle?: "micro" | "univers" | "line"
	/** Windows: where the song strip was dragged to, if it was. */
	songStripPlace?: StripPlace
	/** Show the song's cover in the tracklist's Now playing. */
	tracklistCover?: boolean
	/** Show the song's cover with it in the menu bar, or on Windows its strip. */
	songCover?: boolean
	/** The services with a button on each track, in the order they were picked. */
	trackShortcuts?: TrackService[]
	/** The order they were dragged into in 0.5.1, until the next pick. */
	trackServiceOrder?: TrackService[]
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

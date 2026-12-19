import { promises as fs } from "node:fs"
import path from "node:path"
import { net, app, safeStorage } from "electron"

/**
 * Discogs only answers with a personal access token, so its covers are for
 * those who add theirs: it's stored encrypted, like the NTS login.
 */

const filename = path.join(app.getPath("userData"), "discogs.json")

let token: string | null = null

export async function init() {
	try {
		token = safeStorage.decryptString(await fs.readFile(filename)) || null
	} catch {
		token = null
	}
}

export function hasToken(): boolean {
	return token !== null
}

/** Keeps the token, if Discogs takes it. */
export async function setToken(text: string): Promise<boolean> {
	// They are forty letters: don't send anything else that was copied.
	if (!/^[A-Za-z]{40}$/.test(text)) {
		return false
	}
	const resp = await net.fetch("https://api.discogs.com/oauth/identity", {
		headers: { Authorization: `Discogs token=${text}` },
	})
	if (!resp.ok) {
		return false
	}
	await fs.writeFile(filename, safeStorage.encryptString(text))
	token = text
	return true
}

export async function removeToken() {
	token = null
	await fs.rm(filename, { force: true })
}

type Release = {
	/** "Artist - Release" */
	title: string
	cover_image?: string
}

/** Releases with this track on them. */
export async function search(artist: string, track: string): Promise<Release[]> {
	if (!token) {
		return []
	}
	const params = new URLSearchParams({
		type: "release",
		artist,
		track,
		per_page: "5",
	})
	const resp = await net.fetch(`https://api.discogs.com/database/search?${params}`, {
		headers: { Authorization: `Discogs token=${token}` },
	})
	if (!resp.ok) {
		throw new Error(`Discogs: ${resp.status}`)
	}
	return (await resp.json()).results ?? []
}

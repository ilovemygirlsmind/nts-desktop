import { net, nativeImage } from "electron"

import * as discogs from "./discogs"

/**
 * Finds a song's cover. NTS only gives an artist and title, so this searches
 * for them: on Deezer (quick, and knows most), then MusicBrainz and its Cover
 * Art Archive, then Discogs for those with a token. No cover beats a wrong one,
 * so a result only counts if its artist and title match.
 */

export type Song = { artist: string; title: string }

// Wide enough for the biggest place it shows, on a retina screen.
const SIZE = 400
// Discogs doesn't want its images held on to: nothing is kept on disk.
const KEEP_MS = 6 * 60 * 60 * 1000
// When a service couldn't be reached, try again after this.
const RETRY_MS = 60 * 1000
const MAX_KEPT = 100
const TIMEOUT_MS = 8000
// MusicBrainz takes one request a second.
const MUSICBRAINZ_MS = 1100

type Kept = { until: number; cover: Promise<string | null> }

const kept = new Map<string, Kept>()

/** The cover as a square JPEG's data URL, or null when there is none. */
export function findCover(song: Song): Promise<string | null> {
	const key = `${simplify(song.artist)}\n${simplify(song.title)}`
	const old = kept.get(key)
	if (old && old.until > Date.now()) {
		return old.cover
	}
	const entry: Kept = {
		until: Date.now() + KEEP_MS,
		cover: lookUp(song, () => {
			entry.until = Date.now() + RETRY_MS
		}),
	}
	kept.delete(key)
	kept.set(key, entry)
	for (const oldest of kept.keys()) {
		if (kept.size <= MAX_KEPT) {
			break
		}
		kept.delete(oldest)
	}
	return entry.cover
}

/** Forgets the songs looked up so far, to try them again. */
export function forgetCovers() {
	kept.clear()
}

async function lookUp(song: Song, onFailed: () => void): Promise<string | null> {
	if (!simplify(song.artist) || !simplify(song.title)) {
		return null
	}
	let failed = false
	for (const source of [fromDeezer, fromMusicBrainz, fromDiscogs]) {
		try {
			for (const url of await source(song)) {
				const cover = await load(url)
				if (cover) {
					return cover
				}
			}
		} catch (err) {
			console.warn("cover art:", err)
			failed = true
		}
	}
	if (failed) {
		onFailed()
	}
	return null
}

async function fromDeezer(song: Song): Promise<string[]> {
	const q = encodeURIComponent(`${mainArtist(song.artist)} ${plain(song.title)}`)
	const { data = [] } = await json(`https://api.deezer.com/search?limit=8&q=${q}`)
	return data
		.filter((hit: any) => isSame(song, hit.artist?.name, hit.title))
		.map((hit: any) => hit.album?.cover_big)
		.filter(Boolean)
		.slice(0, 1)
}

async function fromMusicBrainz(song: Song): Promise<string[]> {
	const quoted = (text: string) => `"${text.replace(/["\\]/g, " ")}"`
	const query = encodeURIComponent(
		`recording:${quoted(plain(song.title))} AND artist:${quoted(mainArtist(song.artist))}`,
	)
	const { recordings = [] } = await musicBrainz(
		`https://musicbrainz.org/ws/2/recording?fmt=json&limit=5&query=${query}`,
	)
	const groups: string[] = recordings
		.filter((hit: any) =>
			isSame(
				song,
				hit["artist-credit"]?.map((credit: any) => credit.name).join(" "),
				hit.title,
			),
		)
		.flatMap((hit: any) => hit.releases ?? [])
		.map((release: any) => release["release-group"]?.id)
		.filter(Boolean)
	return [...new Set(groups)]
		.slice(0, 3)
		.map((id) => `https://coverartarchive.org/release-group/${id}/front-500`)
}

async function fromDiscogs(song: Song): Promise<string[]> {
	const releases = await discogs.search(mainArtist(song.artist), plain(song.title))
	return releases
		.filter(
			({ title, cover_image: image }) =>
				// Discogs matched the track itself: it isn't in the result.
				sharesArtist(song.artist, title.split(" - ")[0]) &&
				image &&
				!image.endsWith("spacer.gif"),
		)
		.map((release) => release.cover_image as string)
		.slice(0, 2)
}

let nextTurn = 0

/** Asks MusicBrainz, in turn. It's often too busy, but not for long. */
async function musicBrainz(url: string, tries = 4): Promise<any> {
	const at = Math.max(Date.now(), nextTurn)
	nextTurn = at + MUSICBRAINZ_MS
	await new Promise((resolve) => setTimeout(resolve, at - Date.now()))
	try {
		return await json(url)
	} catch (err) {
		if (tries <= 1) {
			throw err
		}
		return musicBrainz(url, tries - 1)
	}
}

async function json(url: string): Promise<any> {
	const resp = await net.fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
	if (!resp.ok) {
		throw new Error(`${new URL(url).host}: ${resp.status}`)
	}
	return resp.json()
}

/** Loads a cover, cut square and no bigger than needed. */
async function load(url: string): Promise<string | null> {
	const resp = await net.fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
	if (resp.status === 404) {
		return null
	}
	if (!resp.ok) {
		throw new Error(`${new URL(url).host}: ${resp.status}`)
	}
	const image = nativeImage.createFromBuffer(Buffer.from(await resp.arrayBuffer()))
	if (image.isEmpty()) {
		return null
	}
	const { width, height } = image.getSize()
	const side = Math.min(width, height)
	const square = image.crop({
		x: Math.floor((width - side) / 2),
		y: Math.floor((height - side) / 2),
		width: side,
		height: side,
	})
	const sized =
		side > SIZE ? square.resize({ width: SIZE, quality: "best" }) : square
	return `data:image/jpeg;base64,${sized.toJPEG(85).toString("base64")}`
}

/** Without the notes after a title, like (Remastered) or [Live]. */
function plain(text: string): string {
	return text.replace(/\(.*?\)|\[.*?\]/g, " ").trim() || text
}

/** The first of several artists: services list the others differently. */
function mainArtist(artist: string): string {
	return plain(artist)
		.split(/,|\s&\s|\s(?:feat|ft|x|vs)\.?\s/i)[0]
		.trim()
}

/** Lower case, without accents, notes and punctuation, to compare names. */
function simplify(text: string): string {
	return plain(text)
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.trim()
}

function sharesArtist(wanted: string, found = ""): boolean {
	const [a, b] = [simplify(wanted), simplify(found)]
	const main = simplify(mainArtist(wanted))
	return b !== "" && (` ${b} `.includes(` ${main} `) || ` ${a} `.includes(` ${b} `))
}

function isSame(song: Song, artist?: string, title?: string): boolean {
	const [a, b] = [simplify(song.title), simplify(title ?? "")]
	// One may have more to it ("Starlight" and "Starlight Original Mix").
	const isTitle =
		a === b || (b !== "" && (a.startsWith(`${b} `) || b.startsWith(`${a} `)))
	return isTitle && sharesArtist(song.artist, artist)
}

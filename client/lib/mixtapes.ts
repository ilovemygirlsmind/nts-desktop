import { useEffect, useState } from "react"

export type Mixtape = {
	alias: string
	title: string
	subtitle: string
	stream: string
	icon: string
	iconBlack: string
	picture: string
	color: string
}

// Background colour for each mixtape's card, picked to suit its mood. All are
// dark enough for white text and icons.
const colors: Record<string, string> = {
	"christmas-crackers": "#b3261e",
	poolside: "#0e7c86",
	"slow-focus": "#3d5a80",
	"100-percent-hip-hop": "#6b4f3a",
	"memory-lane": "#8e3f8a",
	"4-to-the-floor": "#c2185b",
	"island-time": "#2e7d32",
	"the-tube": "#37474f",
	"sheet-music": "#7a5c12",
	feelings: "#bf360c",
	expansions: "#1a237e",
	"rap-house": "#4a148c",
	labyrinth: "#1f1f1f",
	sweat: "#c43e00",
	otaku: "#0269a4",
	"field-recordings": "#4f7a2b",
}

// Mixtapes NTS adds later get a stable colour derived from their name.
function fallbackColor(alias: string): string {
	let hash = 0
	for (const char of alias) {
		hash = (hash * 31 + char.charCodeAt(0)) % 360
	}
	return `hsl(${hash}, 45%, 32%)`
}

export type MixtapesState = {
	loading: boolean
	data: Mixtape[] | null
	error: Error | null
}

type MixtapeResult = {
	mixtape_alias: string
	title: string
	subtitle: string
	audio_stream_endpoint: string
	media: {
		icon_white: string
		icon_black: string
		picture_medium_large: string
	}
}

export async function mixtapes(signal?: AbortSignal): Promise<Mixtape[]> {
	const resp = await fetch("https://www.nts.live/api/v2/mixtapes", { signal })
	if (!resp.ok) {
		throw new Error(`could not load mixtapes: ${resp.status}`)
	}

	const content: { results: MixtapeResult[] } = await resp.json()
	return content.results.map((result) => ({
		alias: result.mixtape_alias,
		title: result.title,
		subtitle: result.subtitle,
		stream: result.audio_stream_endpoint,
		icon: result.media.icon_white,
		iconBlack: result.media.icon_black,
		picture: result.media.picture_medium_large,
		color: colors[result.mixtape_alias] ?? fallbackColor(result.mixtape_alias),
	}))
}

type Options = {
	skip?: boolean
}

/**
 * Loads the list of NTS Infinite Mixtapes. The list rarely changes, so it is
 * fetched once (and again when coming back online after a failure).
 */
export function useMixtapes(options: Options = {}): MixtapesState {
	const { skip = false } = options
	const [state, setState] = useState<MixtapesState>({
		loading: true,
		data: null,
		error: null,
	})

	const loaded = state.data !== null

	useEffect(
		function () {
			if (skip || loaded) {
				return
			}

			const ctrl = new AbortController()
			mixtapes(ctrl.signal)
				.then((data) => setState({ loading: false, data, error: null }))
				.catch(function (error) {
					if (ctrl.signal.aborted) {
						return
					}
					setState({ loading: false, data: null, error })
				})

			return () => ctrl.abort()
		},
		[skip, loaded],
	)

	return state
}

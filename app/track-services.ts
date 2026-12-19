/** The services a track can be looked up on, in their usual order. */
export const trackServices = [
	{ id: "spotify", name: "Spotify" },
	{ id: "apple-music", name: "Apple Music" },
	{ id: "youtube", name: "YouTube" },
	{ id: "youtube-music", name: "YouTube Music" },
	{ id: "soundcloud", name: "SoundCloud" },
	{ id: "bandcamp", name: "Bandcamp" },
	{ id: "discogs", name: "Discogs" },
	{ id: "whosampled", name: "WhoSampled" },
] as const

export type TrackService = (typeof trackServices)[number]["id"]

/** How many buttons fit on a track in the tracklist. */
export const MAX_SHORTCUTS = 3

type Picked = {
	/** The services with a button on each track, in the order they were picked. */
	trackShortcuts?: TrackService[]
	/** The order they were dragged into in 0.5.1, until the next pick. */
	trackServiceOrder?: TrackService[]
}

const usual: TrackService[] = ["spotify", "youtube", "bandcamp"]

/** The services with a button on each track: the ones picked, or the usual three. */
export function shortcuts(picked: Picked) {
	const { trackShortcuts: shown = usual, trackServiceOrder: order = [] } = picked
	const rank = (id: TrackService) =>
		order.includes(id) ? order.indexOf(id) : order.length
	return [...shown]
		.sort((a, b) => rank(a) - rank(b))
		.flatMap((id) => trackServices.filter((service) => service.id === id))
		.slice(0, MAX_SHORTCUTS)
}

/** Adds or removes a service. With all places taken, it gets the last one. */
export function toggleShortcut(picked: TrackService[], id: TrackService) {
	if (picked.includes(id)) {
		return picked.filter((other) => other !== id)
	}
	return [...picked.slice(0, MAX_SHORTCUTS - 1), id]
}

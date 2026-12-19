/** The services a track can be looked up on, in their usual order. */
export const trackServices = [
	{ id: "spotify", name: "Spotify" },
	{ id: "apple-music", name: "Apple Music" },
	{ id: "youtube", name: "YouTube" },
	{ id: "youtube-music", name: "YouTube Music" },
	{ id: "soundcloud", name: "SoundCloud" },
	{ id: "bandcamp", name: "Bandcamp" },
	{ id: "discogs", name: "Discogs" },
] as const

export type TrackService = (typeof trackServices)[number]["id"]

/** How many buttons fit on a track in the tracklist. */
export const MAX_SHORTCUTS = 3

type Picked = {
	/** The services with a button on each track. */
	trackShortcuts?: TrackService[]
	/** All services, in the order they were dragged into. */
	trackServiceOrder?: TrackService[]
}

const usual: TrackService[] = ["spotify", "youtube", "bandcamp"]

/** All services in the chosen order, with any added since at the end. */
export function orderedServices({ trackServiceOrder: order = [] }: Picked) {
	const rank = (id: TrackService) =>
		order.includes(id) ? order.indexOf(id) : order.length
	return [...trackServices].sort((a, b) => rank(a.id) - rank(b.id))
}

/** The services with a button on each track: the ones picked, or the usual three. */
export function shortcuts(picked: Picked) {
	const shown = picked.trackShortcuts ?? usual
	return orderedServices(picked)
		.filter((service) => shown.includes(service.id))
		.slice(0, MAX_SHORTCUTS)
}

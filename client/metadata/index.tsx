import { useEffect } from "react"

import type { ShowInfo } from "~/app/show"
import type { InfoState } from "~/client/lib/live"
import type { Mixtape } from "~/client/lib/mixtapes"
import type { Stream } from "~/lib/stream"

const artwork = [
	{
		type: "image/png",
		src: "https://raw.githubusercontent.com/ilovemygirlsmind/nts-sidekick/refs/heads/main/logos/logo.png",
	},
]

export function useMetadata(
	playing: Stream | "mixtape" | "show" | null,
	show: ShowInfo | null,
	live: InfoState,
	mixtape: Mixtape | null,
) {
	useEffect(
		function () {
			if (!playing) {
				document.title = "NTS"
				navigator.mediaSession.metadata = null
				return
			}

			if (playing === 1) {
				if (live.data) {
					const title = `NTS 1 - ${live.data?.channel1.now.name}`
					document.title = title
					navigator.mediaSession.metadata = new MediaMetadata({
						title,
						artwork,
					})
				} else {
					document.title = "NTS 1"
					navigator.mediaSession.metadata = null
				}
			}
			if (playing === 2) {
				if (live.data) {
					const title = `NTS 2 - ${live.data?.channel2.now.name}`
					document.title = title
					navigator.mediaSession.metadata = new MediaMetadata({
						title,
						artwork,
					})
				} else {
					document.title = "NTS 2"
					navigator.mediaSession.metadata = null
				}
			}
			if (playing === "mixtape") {
				if (mixtape) {
					const title = `NTS ${mixtape.title}`
					document.title = title
					navigator.mediaSession.metadata = new MediaMetadata({
						title,
						artist: "NTS Infinite Mixtapes",
						artwork: [{ type: "image/jpeg", src: mixtape.picture }],
					})
				} else {
					document.title = "NTS"
					navigator.mediaSession.metadata = null
				}
			}
			if (playing === "show") {
				if (show) {
					const title = `NTS - ${show.name}`
					document.title
					navigator.mediaSession.metadata = new MediaMetadata({
						title,
						artwork,
					})
				} else {
					document.title = "NTS"
					navigator.mediaSession.metadata = null
				}
			}
		},
		[playing, show, live, mixtape],
	)
}

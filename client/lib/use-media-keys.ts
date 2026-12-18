import { useEffect, useRef } from "react"

type Options<T> = {
	/** What is playing now, or null. */
	playing: T | null
	/** Everything that can play, in order, for next/previous. */
	sources: T[]
	/** Used by play when nothing has been played yet. */
	fallback: T
	play: (source: T) => void
	stop: () => void
}

/**
 * Lets the keyboard's media keys, headphone buttons and Control Center's Now
 * Playing control the app. Play resumes whatever played last; next and
 * previous move through the sources.
 */
export function useMediaKeys<T>(options: Options<T>) {
	const ref = useRef(options)
	ref.current = options

	const last = useRef<T | null>(null)
	if (options.playing !== null) {
		last.current = options.playing
	}

	useEffect(function () {
		const session = navigator.mediaSession

		function play() {
			const { sources, fallback } = ref.current
			const source = last.current
			ref.current.play(
				source !== null && sources.includes(source) ? source : fallback,
			)
		}

		function step(by: number) {
			const { sources, playing, fallback } = ref.current
			const from = playing ?? last.current ?? fallback
			const index = Math.max(0, sources.indexOf(from))
			ref.current.play(sources[(index + by + sources.length) % sources.length])
		}

		const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
			["play", play],
			["pause", () => ref.current.stop()],
			["stop", () => ref.current.stop()],
			["nexttrack", () => step(1)],
			["previoustrack", () => step(-1)],
		]

		for (const [action, handler] of handlers) {
			session.setActionHandler(action, handler)
		}
		return function () {
			for (const [action] of handlers) {
				session.setActionHandler(action, null)
			}
		}
	}, [])

	useEffect(
		function () {
			navigator.mediaSession.playbackState =
				options.playing === null ? "paused" : "playing"
		},
		[options.playing],
	)
}

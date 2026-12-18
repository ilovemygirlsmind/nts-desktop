import { useEffect, useRef } from "react"

type Props = {
	src: string
	playing: boolean
	onPlay: () => void
	onStop: () => void
	volume?: number
}

export function Player(props: Props) {
	const { src, playing, onStop, onPlay, volume = 1 } = props

	const ref = useRef<HTMLAudioElement | null>(null)

	// The latest handlers, so the listeners below are added once.
	const handlers = useRef({ onPlay, onStop })
	handlers.current = { onPlay, onStop }

	useEffect(function () {
		const audio = ref.current
		if (!audio) {
			return
		}
		const play = () => handlers.current.onPlay()
		// Taking a playing player off the page (switching mixtapes swaps it
		// for a new one) pauses it a moment later. That isn't the listener
		// stopping, so it mustn't stop the player that replaced it.
		const stop = () => audio.isConnected && handlers.current.onStop()
		audio.addEventListener("play", play)
		audio.addEventListener("pause", stop)
		audio.addEventListener("stop", stop)
		return () => {
			audio.removeEventListener("play", play)
			audio.removeEventListener("pause", stop)
			audio.removeEventListener("stop", stop)
		}
	}, [])

	useEffect(
		function () {
			if (!ref.current) {
				return
			}

			if (!playing) {
				ref.current?.pause()
				return
			}

			ref.current.load()
			ref.current?.play()
		},
		[playing],
	)

	useEffect(
		function () {
			if (!ref.current) {
				return
			}
			ref.current.volume = volume
		},
		[volume],
	)

	return <audio src={src} ref={ref} />
}

import { useEffect, useRef } from "react"

// How far (in wheel delta pixels) a horizontal swipe has to travel before it
// counts as a swipe.
const THRESHOLD = 50

// How long the wheel has to be quiet before a new swipe can start. This
// swallows the momentum events macOS keeps sending after the fingers lift.
const QUIET_MS = 250

type Handlers = {
	onSwipeLeft: () => void
	onSwipeRight: () => void
}

/**
 * Calls onSwipeLeft / onSwipeRight once per two-finger horizontal trackpad
 * swipe. Mostly-vertical scrolling is ignored, so scrollable content keeps
 * working.
 */
export function useSwipe(handlers: Handlers) {
	const ref = useRef(handlers)
	ref.current = handlers

	useEffect(function () {
		let distance = 0
		let fired = false
		let timer: ReturnType<typeof setTimeout> | null = null

		function handle(evt: WheelEvent) {
			if (Math.abs(evt.deltaX) <= Math.abs(evt.deltaY)) {
				return
			}

			evt.preventDefault()

			if (timer) {
				clearTimeout(timer)
			}
			timer = setTimeout(function () {
				distance = 0
				fired = false
			}, QUIET_MS)

			if (fired) {
				return
			}

			distance += evt.deltaX
			if (Math.abs(distance) < THRESHOLD) {
				return
			}

			fired = true
			// Fingers moving left scroll the content right: go to the next channel,
			// like paging through photos.
			if (distance > 0) {
				ref.current.onSwipeLeft()
			} else {
				ref.current.onSwipeRight()
			}
		}

		window.addEventListener("wheel", handle, { passive: false })
		return function () {
			window.removeEventListener("wheel", handle)
			if (timer) {
				clearTimeout(timer)
			}
		}
	}, [])
}

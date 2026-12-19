import { useEffect, useRef } from "react"

// How far (in wheel delta pixels) a horizontal swipe has to travel before it
// counts as a swipe.
const THRESHOLD = 50

// How long the wheel has to be quiet before a new swipe can start, when
// nothing else shows that one has.
const QUIET_MS = 250

// After a swipe, macOS keeps sending "momentum" events that only ever slow
// down. A new swipe made during that tail speeds up again (or goes the other
// way), so it can start straight away instead of waiting for the quiet.
// Speeds below this are too small to judge either way.
const MIN_SPEED = 3
// The tail has to have slowed to this share of its peak before speeding up
// counts as a new swipe, so a finger that speeds up mid-swipe isn't a second.
const SETTLED = 0.4
// And the speed has to grow by this much over the slowest since then.
const RISE = 2.5
// Momentum can jump once; a new swipe keeps speeding up, so it takes this
// many faster events in a row.
const RISING_EVENTS = 3
// Nor can a new swipe start sooner than this after the last one.
const MIN_GAP_MS = 200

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
		// Since the last swipe fired: its direction, fastest and slowest speed.
		let sign = 0
		let peak = 0
		let lowest = Number.POSITIVE_INFINITY
		let firedAt = 0
		// How many events in a row have been faster than the one before.
		let rises = 0
		let last = 0
		let timer: ReturnType<typeof setTimeout> | null = null

		function reset() {
			distance = 0
			fired = false
			peak = 0
			lowest = Number.POSITIVE_INFINITY
			rises = 0
			last = 0
		}

		function handle(evt: WheelEvent) {
			// A mouse wheel turned with shift held counts as sideways. macOS turns
			// it into that itself; Windows leaves it as an up or down scroll.
			const sideways = evt.shiftKey && evt.deltaX === 0
			const deltaX = sideways ? evt.deltaY : evt.deltaX
			const deltaY = sideways ? 0 : evt.deltaY
			if (Math.abs(deltaX) <= Math.abs(deltaY)) {
				return
			}

			evt.preventDefault()

			if (timer) {
				clearTimeout(timer)
			}
			timer = setTimeout(reset, QUIET_MS)

			const speed = Math.abs(deltaX)
			rises = speed > last ? rises + 1 : 0
			last = speed
			if (fired && speed >= MIN_SPEED) {
				const reversed = Math.sign(deltaX) !== sign && rises >= 2
				const settled = lowest <= peak * SETTLED
				const rising = settled && rises >= RISING_EVENTS && speed >= lowest * RISE
				const apart = evt.timeStamp - firedAt >= MIN_GAP_MS
				if (apart && (reversed || rising)) {
					// A new swipe: count it from here.
					reset()
				} else {
					peak = Math.max(peak, speed)
					lowest = Math.min(lowest, speed)
					return
				}
			} else if (fired) {
				return
			}

			distance += deltaX
			if (Math.abs(distance) < THRESHOLD) {
				return
			}

			fired = true
			firedAt = evt.timeStamp
			sign = Math.sign(distance)
			peak = speed
			lowest = speed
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

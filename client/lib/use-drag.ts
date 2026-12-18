import { type RefObject, useEffect, useRef } from "react"

// How far the pointer moves before a press is a drag rather than a click.
const SLOP = 6
// How far to pull a card for letting go to move on to the next one...
const THRESHOLD = 70
// ...or, for a quick flick, how far and how fast (pixels per millisecond).
const FLICK = 20
const FLICK_SPEED = 0.25
// A flick's speed is measured over the last moments before letting go.
const SPEED_MS = 120

type Options = {
	enabled: boolean
	/** How long the cards take to settle, matching the slider's own move. */
	duration: number
	onNext: () => void
	onPrev: () => void
}

/**
 * Moves between cards by pulling them sideways with the mouse, for computers
 * without a trackpad to swipe on. Presses can start on the element, or on
 * anything marked data-drag on top of it.
 */
export function useDrag(ref: RefObject<HTMLElement>, options: Options) {
	const latest = useRef(options)
	latest.current = options
	const { enabled } = options

	useEffect(
		function () {
			const el = ref.current
			if (!el || !enabled) {
				return
			}

			let press: { id: number; x: number; y: number } | null = null
			let dragging = false
			let offset = 0
			let trail: { x: number; time: number }[] = []

			function down(evt: PointerEvent) {
				const target = evt.target as Element
				if (press || evt.button !== 0 || target.closest("[data-no-drag]")) {
					return
				}
				if (!el?.contains(target) && !target.closest("[data-drag]")) {
					return
				}
				press = { id: evt.pointerId, x: evt.clientX, y: evt.clientY }
				trail = [{ x: evt.clientX, time: evt.timeStamp }]
			}

			function move(evt: PointerEvent) {
				if (!el || !press || evt.pointerId !== press.id) {
					return
				}
				const dx = evt.clientX - press.x
				const dy = evt.clientY - press.y
				if (!dragging) {
					if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) {
						return
					}
					if (Math.abs(dx) <= Math.abs(dy)) {
						press = null
						return
					}
					dragging = true
					// Keep following the pointer when it leaves the window.
					el.setPointerCapture(evt.pointerId)
				}
				trail.push({ x: evt.clientX, time: evt.timeStamp })
				const width = window.innerWidth
				offset = Math.max(-width, Math.min(width, dx))
				// Apart from "transform", which the slider moves by itself.
				el.style.translate = `${offset}px`
			}

			function finish(evt: PointerEvent, cancelled: boolean) {
				if (!el || !press || evt.pointerId !== press.id) {
					return
				}
				press = null
				if (!dragging) {
					return
				}
				dragging = false
				const from = offset
				offset = 0

				// Letting go over a button isn't a click on it.
				const swallow = (click: Event) => {
					click.stopPropagation()
					click.preventDefault()
				}
				window.addEventListener("click", swallow, { capture: true, once: true })
				setTimeout(() => window.removeEventListener("click", swallow, true), 0)

				// Ease out of the pull, along with the slider's move if there is one.
				el.style.translate = ""
				el.animate([{ translate: `${from}px` }, { translate: "0px" }], {
					duration: latest.current.duration,
					easing: "ease",
				})

				if (cancelled) {
					return
				}
				const recent = trail.filter((p) => evt.timeStamp - p.time <= SPEED_MS)
				const first = recent[0]
				const speed = first
					? (evt.clientX - first.x) / Math.max(1, evt.timeStamp - first.time)
					: 0
				const flicked =
					Math.abs(from) >= FLICK &&
					Math.abs(speed) >= FLICK_SPEED &&
					Math.sign(speed) === Math.sign(from)
				if (Math.abs(from) < THRESHOLD && !flicked) {
					return
				}
				if (from < 0) {
					latest.current.onNext()
				} else {
					latest.current.onPrev()
				}
			}

			const up = (evt: PointerEvent) => finish(evt, false)
			const cancel = (evt: PointerEvent) => finish(evt, true)

			window.addEventListener("pointerdown", down)
			window.addEventListener("pointermove", move)
			window.addEventListener("pointerup", up)
			window.addEventListener("pointercancel", cancel)
			return function () {
				window.removeEventListener("pointerdown", down)
				window.removeEventListener("pointermove", move)
				window.removeEventListener("pointerup", up)
				window.removeEventListener("pointercancel", cancel)
				el.style.translate = ""
			}
		},
		[ref, enabled],
	)
}

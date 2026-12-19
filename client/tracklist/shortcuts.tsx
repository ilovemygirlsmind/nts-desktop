import classnames from "classnames"
import { type KeyboardEvent, type PointerEvent, useEffect, useState } from "react"
import { createPortal } from "react-dom"

import {
	MAX_SHORTCUTS,
	type TrackService,
	orderedServices,
	shortcuts,
} from "~/app/track-services"
import { usePreferences } from "~/client/lib/preferences"

import { ServiceIcon } from "./service-icon"
import css from "./shortcuts.module.css"

type Props = {
	onClose: () => void
}

/**
 * Picks which services have a button on each track, and in what order. It stays
 * open while ticking and dragging: a click outside it, or Esc, closes it.
 */
export function Shortcuts(props: Props) {
	const { onClose } = props
	const { preferences, updatePreferences } = usePreferences()
	const services = orderedServices(preferences)
	const picked = shortcuts(preferences).map((service) => service.id)
	const [dragged, setDragged] = useState<TrackService | null>(null)

	useEffect(
		function () {
			// Before the window's own keys, where Esc closes the tracklist.
			function handle(evt: globalThis.KeyboardEvent) {
				if (evt.key === "Escape") {
					evt.stopPropagation()
					onClose()
				}
			}
			window.addEventListener("keydown", handle, true)
			window.addEventListener("blur", onClose)
			return () => {
				window.removeEventListener("keydown", handle, true)
				window.removeEventListener("blur", onClose)
			}
		},
		[onClose],
	)

	function toggle(id: TrackService) {
		const next = picked.includes(id)
			? picked.filter((other) => other !== id)
			: [...picked, id]
		updatePreferences((prefs) => ({ ...prefs, trackShortcuts: next }))
	}

	function move(id: TrackService, to: number) {
		const order = services.map((service) => service.id)
		const from = order.indexOf(id)
		if (to === from || to < 0 || to >= order.length) {
			return
		}
		order.splice(from, 1)
		order.splice(to, 0, id)
		updatePreferences((prefs) => ({ ...prefs, trackServiceOrder: order }))
	}

	function handleDrag(evt: PointerEvent<HTMLButtonElement>) {
		const list = evt.currentTarget.closest("ul")
		if (!dragged || !list) {
			return
		}
		const { top, height } = list.getBoundingClientRect()
		const row = Math.floor(((evt.clientY - top) / height) * services.length)
		move(dragged, Math.max(0, Math.min(services.length - 1, row)))
	}

	function handleKey(evt: KeyboardEvent, id: TrackService, at: number) {
		if (evt.key === "ArrowUp" || evt.key === "ArrowDown") {
			evt.preventDefault()
			move(id, at + (evt.key === "ArrowUp" ? -1 : 1))
		}
	}

	return createPortal(
		<div
			className={css.backdrop}
			data-no-drag
			onPointerDown={(evt) => evt.target === evt.currentTarget && onClose()}
			onContextMenu={(evt) => evt.preventDefault()}
		>
			<div className={css.menu} role="dialog" aria-label="Music shortcuts">
				<div className={css.heading}>
					Shortcuts
					<span>
						{picked.length}/{MAX_SHORTCUTS}
					</span>
				</div>
				<ul className={css.list}>
					{services.map(({ id, name }, at) => {
						const checked = picked.includes(id)
						return (
							<li
								key={id}
								className={classnames(css.row, dragged === id && css.dragged)}
							>
								<label className={css.label}>
									<input
										type="checkbox"
										checked={checked}
										disabled={!checked && picked.length >= MAX_SHORTCUTS}
										onChange={() => toggle(id)}
									/>
									<ServiceIcon service={id} />
									{name}
								</label>
								<button
									type="button"
									className={css.handle}
									title="Drag to change the order"
									aria-label={`Move ${name}`}
									onPointerDown={(evt) => {
										evt.currentTarget.setPointerCapture(evt.pointerId)
										setDragged(id)
									}}
									onPointerMove={handleDrag}
									onPointerUp={() => setDragged(null)}
									onPointerCancel={() => setDragged(null)}
									onKeyDown={(evt) => handleKey(evt, id, at)}
								>
									<svg viewBox="0 0 12 10" aria-hidden="true">
										<path d="M1 2h10M1 5h10M1 8h10" />
									</svg>
								</button>
							</li>
						)
					})}
				</ul>
			</div>
		</div>,
		document.body,
	)
}

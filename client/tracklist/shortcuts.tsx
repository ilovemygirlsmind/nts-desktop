import classnames from "classnames"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import {
	type TrackService,
	shortcuts,
	toggleShortcut,
	trackServices,
} from "~/app/track-services"
import { usePreferences } from "~/client/lib/preferences"

import { ServiceIcon } from "./service-icon"
import css from "./shortcuts.module.css"

type Props = {
	onClose: () => void
}

/**
 * Picks which services have a button on each track, in the order they're clicked.
 * It stays open while picking: a click outside it, or Esc, closes it.
 */
export function Shortcuts(props: Props) {
	const { onClose } = props
	const { preferences, updatePreferences } = usePreferences()
	const picked = shortcuts(preferences).map((service) => service.id)
	const [pointed, setPointed] = useState<string | null>(null)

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
		updatePreferences((prefs) => ({
			...prefs,
			trackShortcuts: toggleShortcut(picked, id),
			trackServiceOrder: undefined,
		}))
	}

	return createPortal(
		<div
			className={css.backdrop}
			data-no-drag
			onPointerDown={(evt) => evt.target === evt.currentTarget && onClose()}
			onContextMenu={(evt) => evt.preventDefault()}
		>
			<div className={css.menu} role="dialog" aria-label="Music shortcuts">
				<div className={css.heading}>{pointed ?? "Find songs on"}</div>
				<div className={css.grid}>
					{trackServices.map(({ id, name }) => (
						<button
							key={id}
							type="button"
							className={classnames(css.service, picked.includes(id) && css.on)}
							aria-label={name}
							aria-pressed={picked.includes(id)}
							onClick={() => toggle(id)}
							onPointerEnter={() => setPointed(name)}
							onPointerLeave={() => setPointed(null)}
							onFocus={() => setPointed(name)}
							onBlur={() => setPointed(null)}
						>
							<span>
								<ServiceIcon service={id} />
							</span>
						</button>
					))}
				</div>
			</div>
		</div>,
		document.body,
	)
}

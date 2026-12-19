import classnames from "classnames"
import { type ReactNode, createContext, useContext, useEffect, useRef } from "react"

import css from "./sheet.module.css"

type Props = {
	/** The card itself (the show photo). */
	front: ReactNode
	/** Header shown at the top of the panel, next to the close button. */
	title: ReactNode
	/** The panel's content, or null when there is nothing to show. */
	panel: ReactNode | null
	/** Label for a tab on the front that opens the panel; none without. */
	tab?: string
	open: boolean
	onOpenChange: (open: boolean) => void
	/** Buttons in the card's top right corner, which scroll away with it. */
	corner?: ReactNode
}

/**
 * A card with a panel under it. Scrolling always settles on either the card or
 * the panel, never in between, and the panel opens and closes from the
 * outside too (tab, button, keyboard).
 */
/**
 * Whether sheets animate opening and closing. Off while the window is hidden
 * or just opening, so it appears already on the tracklist.
 */
export const SheetMotion = createContext(true)

export function Sheet(props: Props) {
	const { front, title, panel, tab, open, onOpenChange, corner } = props
	const ref = useRef<HTMLDivElement>(null)
	const hasPanel = panel !== null
	const animate = useContext(SheetMotion)

	// Follow the open state. The slider renders every card more than once, and
	// this keeps all copies in step.
	useEffect(
		function () {
			const el = ref.current
			if (!el) {
				return
			}
			const top = open && hasPanel ? el.clientHeight : 0
			if (Math.abs(el.scrollTop - top) > 1) {
				el.scrollTo({ top, behavior: animate ? "smooth" : "instant" })
			}
		},
		[open, hasPanel, animate],
	)

	// Report when the user scrolls the panel open or closed.
	useEffect(
		function () {
			const el = ref.current
			if (!el) {
				return
			}
			function handle() {
				if (!el) {
					return
				}
				const isOpen = el.scrollTop > el.clientHeight / 2
				if (isOpen !== open) {
					onOpenChange(isOpen)
				}
			}
			el.addEventListener("scrollend", handle)
			return () => el.removeEventListener("scrollend", handle)
		},
		[open, onOpenChange],
	)

	return (
		<div ref={ref} className={classnames(css.sheet, hasPanel && css.scrollable)}>
			<div className={css.front}>
				{front}
				{corner}
				{hasPanel && tab && (
					<button
						type="button"
						className={classnames(css.tab, open && css.hidden)}
						onClick={() => onOpenChange(true)}
					>
						<Chevron up /> {tab}
					</button>
				)}
			</div>
			{hasPanel && (
				<div className={css.panel}>
					<div className={css.bar}>
						<button
							type="button"
							className={css.close}
							title="Back to the card"
							onClick={() => onOpenChange(false)}
						>
							<Chevron />
						</button>
						<div className={css.title}>{title}</div>
					</div>
					<div className={css.body}>{panel}</div>
				</div>
			)}
		</div>
	)
}

function Chevron(props: { up?: boolean }) {
	return (
		<svg viewBox="0 0 12 8" className={css.chevron} aria-hidden="true">
			<path d={props.up ? "M1 7l5-5 5 5" : "M1 1l5 5 5-5"} />
		</svg>
	)
}

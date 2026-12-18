import classnames from "classnames"
import { type WheelEvent, useCallback, useEffect, useRef, useState } from "react"

import type { Mixtape, MixtapesState } from "./lib/mixtapes"
import { PlayButton } from "./play"

import css from "./mixtapes.module.css"

// Scroll distance (wheel delta pixels) for the dial to turn one step.
const WHEEL_STEP = 70

type Props = {
	mixtapes: MixtapesState
	selected: string | null
	/** "turn" while scrolling the dial: the sound waits for it to rest. */
	onSelect: (alias: string, how?: "turn" | "pick") => void
	playing: boolean
	onPlay: () => void
	onStop: () => void
}

export function Mixtapes(props: Props) {
	const { mixtapes, selected, onSelect, playing, onPlay, onStop } = props
	const list = mixtapes.data ?? []
	const count = list.length
	const index = Math.max(
		0,
		list.findIndex((mixtape) => mixtape.alias === selected),
	)
	const current: Mixtape | undefined = list[index]

	// The pointer keeps a running count of steps instead of the plain index, so
	// going from the last mixtape to the first turns one step forward instead of
	// spinning all the way back.
	const [steps, setSteps] = useState(index)
	useEffect(
		function () {
			if (count === 0) {
				return
			}
			setSteps(function (steps) {
				const delta = shortest(mod(steps, count), index, count)
				return steps + delta
			})
		},
		[index, count],
	)

	const turn = useCallback(
		function (by: number) {
			if (count === 0) {
				return
			}
			onSelect(list[mod(index + by, count)].alias, "turn")
		},
		[list, index, count, onSelect],
	)

	const wheel = useRef(0)
	const handleWheel = useCallback(
		function (evt: WheelEvent) {
			// Horizontal swipes are for moving between cards, and so is scrolling
			// with shift held.
			if (evt.shiftKey || Math.abs(evt.deltaY) <= Math.abs(evt.deltaX)) {
				return
			}
			wheel.current += evt.deltaY
			if (Math.abs(wheel.current) < WHEEL_STEP) {
				return
			}
			const by = wheel.current > 0 ? 1 : -1
			wheel.current = 0
			turn(by)
		},
		[turn],
	)

	const toggle = useCallback(
		function () {
			if (playing) {
				onStop()
			} else {
				onPlay()
			}
		},
		[playing, onPlay, onStop],
	)

	if (!current) {
		return (
			<div className={css.empty}>
				{mixtapes.error ? "Could not load the mixtapes" : "Loading mixtapes…"}
			</div>
		)
	}

	const angle = 360 / count

	return (
		<div
			className={classnames(css.mixtapes, playing && css.playing)}
			onWheel={handleWheel}
		>
			<button type="button" className={css.header} onClick={toggle}>
				<div className={css.badge}>
					<img src={current.icon} draggable={false} />
					<PlayButton playing={playing} className={css.play} />
				</div>
				<div className={css.label}>Infinite Mixtapes</div>
			</button>

			<div className={css.dial}>
				{/* The icons stay put, like the markings on a radio; the knob in
				    the middle turns its notch to the selected one. */}
				<div className={css.knob}>
					{/* Only the notch turns, so the knob's shadow stays put. */}
					<div
						className={css.turn}
						style={{ transform: `rotate(${steps * angle}deg)` }}
					>
						<div className={css.notch} />
					</div>
				</div>
				{list.map(function (mixtape, idx) {
					const active = idx === index
					return (
						<button
							type="button"
							key={mixtape.alias}
							title={mixtape.title}
							className={classnames(css.icon, active && css.active)}
							style={{
								transform: `rotate(${idx * angle}deg) translateY(-5.6rem) rotate(${-idx * angle}deg)`,
								...(active ? { background: mixtape.color } : {}),
							}}
							onClick={() => (active ? toggle() : onSelect(mixtape.alias))}
						>
							<img src={mixtape.icon} draggable={false} />
						</button>
					)
				})}
			</div>

			{/* Sized like the live cards' footer: the name in a box, bottom left. */}
			<div className={css.footer}>
				<div className={css.description}>
					<span>{current.subtitle}</span>
				</div>
				<span className={css.name}>{current.title}</span>
			</div>
		</div>
	)
}

function mod(n: number, m: number): number {
	return ((n % m) + m) % m
}

// The shortest signed number of steps from one dial position to another.
function shortest(from: number, to: number, count: number): number {
	const forward = mod(to - from, count)
	return forward > count / 2 ? forward - count : forward
}

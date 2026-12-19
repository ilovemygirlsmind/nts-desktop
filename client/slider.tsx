import { Children, Fragment, useEffect, useRef, useState } from "react"

import { isWindows } from "./electron"
import { useDrag } from "./lib/use-drag"

import css from "./slider.module.css"

type SliderProps = {
	index: number
	// Cards left out (null or false) take no room.
	children: React.ReactNode
	animate: boolean
	/** Pulling a card to the left or right. */
	onNext: () => void
	onPrev: () => void
}

function direction(
	prev: number,
	index: number,
	len: number,
): "prev" | "next" | null {
	if (prev === len - 1 && index === 0) {
		return "next"
	}
	if (index === len - 1 && prev === 0) {
		return "prev"
	}
	if (index > prev) {
		return "next"
	}

	if (index < prev) {
		return "prev"
	}

	return null
}

function diff(dir: "prev" | "next" | null) {
	if (dir === null) {
		return 0
	}
	if (dir === "next") {
		return 1
	}
	return -1
}

const time = 400

export function Slider(props: SliderProps) {
	const { index, children, animate, onNext, onPrev } = props
	const ref = useRef<HTMLDivElement>(null)
	// Macs have their trackpad to swipe on.
	useDrag(ref, { enabled: isWindows, duration: time, onNext, onPrev })
	const slides = Children.toArray(children)
	const len = slides.length
	const [state, setState] = useState({
		animate,
		index,
		lastIndex: index,
	})

	useEffect(
		function () {
			setState((state) => ({
				animate: true,
				index: state.index + diff(direction(state.index, index, len)),
				lastIndex: state.index,
			}))

			const t = setTimeout(
				() =>
					setState((state) => ({
						...state,
						animate: false,
						index,
					})),
				time,
			)

			return () => clearTimeout(t)
		},
		[index, len],
	)

	const style = {
		width: `${3 * len * 100}vw`,
		transform: `translateX(${-(state.index + len) * 100}vw)`,
		transition: animate && state.animate ? `transform ${time}ms` : "",
	}

	return (
		<div ref={ref} className={css.slider} style={style}>
			{[0, 1, 2].map((copy) => (
				<Fragment key={copy}>{slides}</Fragment>
			))}
		</div>
	)
}

type SlideProps = {
	children: React.ReactElement[] | React.ReactElement
}

export function Slide(props: SlideProps) {
	const { children } = props
	return <div className={css.slide}>{children}</div>
}

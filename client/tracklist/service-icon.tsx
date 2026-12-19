import type { ReactNode } from "react"

import type { TrackService } from "~/app/track-services"

import css from "./service-icon.module.css"

/** Outlines that fill in on hover, sized to look equally large. */
const icons: Record<TrackService, ReactNode> = {
	spotify: (
		<>
			{/* A circle reads larger than a rectangle of the same width. */}
			<circle className={css.shape} cx="12" cy="12" r="9.75" />
			<path
				className={css.mark}
				d="M7.17 9.59c3.34 -1.02 7.06 -0.74 9.84 0.84M7.73 12.46c2.69 -0.74 5.57 -0.46 7.99 0.74M8.29 15.16c2.14 -0.46 4.18 -0.28 6.04 0.56"
			/>
		</>
	),
	"apple-music": (
		<>
			<rect className={css.shape} x="3" y="3" width="18" height="18" rx="4.6" />
			<path className={css.mark} d="M10 15.8V8.4l6-1.3v7.4" />
			<ellipse className={css.markFill} cx="8.7" cy="15.9" rx="1.4" ry="1.1" />
			<ellipse className={css.markFill} cx="14.7" cy="14.6" rx="1.4" ry="1.1" />
		</>
	),
	youtube: (
		<>
			<rect className={css.shape} x="1.5" y="5" width="21" height="14" rx="4.2" />
			<path className={css.markFill} d="M10 9v6l5.2-3z" />
		</>
	),
	// YouTube's play button, in a circle.
	"youtube-music": (
		<>
			<circle className={css.shape} cx="12" cy="12" r="9.75" />
			<circle className={css.mark} cx="12" cy="12" r="5.4" />
			<path className={css.markFill} d="M10.7 9.8v4.4l3.6-2.2z" />
		</>
	),
	// The cloud, with the lines of its sound wave on the left.
	soundcloud: (
		<>
			<path
				className={css.shape}
				d="M11.2 17.8V7.6c.7-.6 1.6-.9 2.6-.9 2.3 0 4.1 1.7 4.4 4 .4-.2.8-.2 1.2-.2 2 0 3.5 1.6 3.5 3.6s-1.5 3.7-3.5 3.7z"
			/>
			<path className={css.line} d="M8.3 8.8v9M5.3 11v6.8M2.3 13v3.7" />
		</>
	),
	// Bandcamp's slanted parallelogram, as tall as the YouTube rectangle.
	bandcamp: <path className={css.shape} d="M1.35 19 7.65 5h15l-6.3 14z" />,
	// A record: its label, and the hole in the middle.
	discogs: (
		<>
			<circle className={css.shape} cx="12" cy="12" r="9.75" />
			<circle className={css.mark} cx="12" cy="12" r="4.2" />
			<circle className={css.markFill} cx="12" cy="12" r="0.6" />
		</>
	),
	// The arrow from one record to the other.
	whosampled: <path className={css.shape} d="M2 8.2h10.6v-4L22 12l-9.4 7.8v-4H2z" />,
}

export function ServiceIcon(props: { service: TrackService }) {
	return (
		<svg viewBox="0 0 24 24" className={css.icon} aria-hidden="true">
			{icons[props.service]}
		</svg>
	)
}

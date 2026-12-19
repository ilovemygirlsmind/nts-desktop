import type { ReactNode } from "react"

import type { ShowInfo } from "~/app/show"

import { Controls, formatDuration } from "./controls"
import { Sheet } from "./sheet"
import { Tracklist } from "./tracklist/index"

import css from "./show.module.css"

type Props = {
	show: ShowInfo | null
	onPlay: () => void
	onStop: () => void
	onSeek: (pos: number) => void
	playing: boolean
	duration: number
	position: number
	open: boolean
	onOpenChange: (open: boolean) => void
	corner?: ReactNode
}

export function Show(props: Props) {
	const {
		show,
		onPlay,
		onStop,
		onSeek,
		playing,
		duration,
		position,
		open,
		onOpenChange,
	} = props

	// The card only appears once an episode is loaded (see app.tsx).
	if (!show) {
		return null
	}

	const { image, name, location, date, tracklist } = show

	const front = (
		<div className={css.top}>
			<img src={image} className={css.image} draggable={false} />
			<div className={css.header}>
				<div className={css.date}>{formatDate(date)}</div>
			</div>
			<div className={css.footer}>
				<div className={css.location}>{location}</div>
				<br />
				<span className={css.name}>{name}</span>
			</div>
		</div>
	)

	const tab =
		tracklist.length > 0
			? `Controls & ${tracklist.length} ${tracklist.length === 1 ? "track" : "tracks"}`
			: "Controls"

	return (
		<Sheet
			front={front}
			title={<span className={css.panelName}>{name}</span>}
			tab={tab}
			open={open}
			onOpenChange={onOpenChange}
			corner={props.corner}
			panel={
				<>
					<Controls
						show={show}
						duration={duration}
						position={position}
						playing={playing}
						onPlay={onPlay}
						onStop={onStop}
						onSeek={onSeek}
					/>
					{tracklist.length === 0 && (
						<div className={css.notracklist}>No tracklist provided</div>
					)}
					<Tracklist
						position={position}
						onSeek={onSeek}
						formatPosition={formatDuration}
						tracklist={tracklist.map(function (track) {
							const start = track.offset ?? track.offset_estimate ?? null
							const duration = track.duration ?? track.duration_estimate ?? null
							const end = start && duration ? start + duration : null

							return {
								title: track.title,
								artist: track.artist,
								start,
								end,
							}
						})}
					/>
				</>
			}
		/>
	)
}

function formatDate(date: Date): string {
	return date
		.toLocaleDateString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "2-digit",
		})
		.replace(/\//g, ".")
}

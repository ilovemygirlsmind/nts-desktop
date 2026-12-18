import classnames from "classnames"
import { type MouseEvent, useCallback } from "react"

import type { TrackSearch } from "~/app/application"
import { electron } from "~/client/electron"
import { Indicator } from "~/client/indicator"
import { notify } from "~/client/notifications"

import css from "./styles.module.css"

export type Track = {
	title: string
	artist: string
	start?: number | null
	end?: number | null
}

type TracklistProps = {
	tracklist: Track[]
	position: number
	formatPosition: (position: number) => string
	onSeek?: (position: number) => void
	/**
	 * Leave the pinned "Now playing" track out of the list below it. Live
	 * tracklists use this: the list is then the tracks played before.
	 */
	omitCurrent?: boolean
}

export function Tracklist(props: TracklistProps) {
	const { tracklist, onSeek, position, formatPosition, omitCurrent = false } = props
	if (tracklist.length === 0) {
		return null
	}

	const currentIndex = tracklist.findIndex((track) => isActive(track, position))
	const current = currentIndex === -1 ? null : tracklist[currentIndex]
	const rest =
		omitCurrent && current
			? tracklist.filter((_, index) => index !== currentIndex)
			: tracklist

	return (
		<div>
			{current && <NowPlaying track={current} />}
			{rest.length > 0 && (
				<>
					<div className={css.heading}>
						{omitCurrent && current ? "Earlier" : "Tracklist"}
					</div>
					<ul className={css.tracklist}>
						{rest.map((track, index) => (
							<TrackItem
								key={`${track.start}_${index}`}
								track={track}
								active={track === current}
								onSeek={onSeek}
								formatPosition={formatPosition}
							/>
						))}
					</ul>
				</>
			)}
		</div>
	)
}

function isActive(track: Track, position: number): boolean {
	const from = track.start
	const to = track.end ?? null
	if (!from) {
		return false
	}
	return !to || (from <= position && position < to)
}

function useCopy(track: Track) {
	const { artist, title } = track
	return useCallback(
		function () {
			navigator.clipboard.writeText(`${artist} - ${title}`)
			notify({ message: "copied to clipboard!", ttl: 2000 })
		},
		[artist, title],
	)
}

function NowPlaying(props: { track: Track }) {
	const { track } = props
	const handleClick = useCopy(track)

	return (
		<div className={css.now}>
			<div className={css.label}>
				Now playing <Indicator className={css.indicator} />
			</div>
			<div className={css.nowRow}>
				<button type="button" className={css.nowInfo} onClick={handleClick}>
					<div className={css.nowArtist}>{track.artist}</div>
					<div className={css.nowTitle}>{track.title}</div>
				</button>
				<ServiceButtons track={track} />
			</div>
		</div>
	)
}

type TrackProps = {
	track: Track
	active: boolean
	onSeek?: (position: number) => void
	formatPosition: (position: number) => string
}

function TrackItem(props: TrackProps) {
	const { track, active, formatPosition, onSeek } = props
	const from = track.start
	const handleClick = useCopy(track)

	const handleSeek = useCallback(
		function (evt: MouseEvent<HTMLDivElement>) {
			evt.stopPropagation()
			if (typeof from !== "number" || !onSeek) {
				return
			}
			onSeek(from)
		},
		[onSeek, from],
	)

	return (
		<li
			onClick={handleClick}
			className={classnames(css.track, active && css.active, onSeek && css.seekable)}
		>
			<div className={css.time} onClick={handleSeek}>
				{typeof from === "number" ? (
					<span className={css.from}>{formatPosition(from)}</span>
				) : (
					<span className={classnames(css.from, css.unknown)}>--:--</span>
				)}
			</div>

			<div className={css.info}>
				<div className={css.artist}>{track.artist}</div>
				<div className={css.title}>{track.title}</div>
			</div>

			<ServiceButtons track={track} className={css.rowServices} />
		</li>
	)
}

type ServiceButtonsProps = {
	track: Track
	className?: string
}

function ServiceButtons(props: ServiceButtonsProps) {
	const { track, className } = props

	const search = useCallback(
		function (evt: MouseEvent, service: TrackSearch["service"]) {
			// Don't also copy the track, which clicking the row does.
			evt.stopPropagation()
			const payload: TrackSearch = {
				service,
				artist: track.artist,
				title: track.title,
			}
			electron.send("search-track", payload)
		},
		[track.artist, track.title],
	)

	return (
		<div className={classnames(css.services, className)}>
			<button
				type="button"
				title="Find on Spotify"
				onClick={(evt) => search(evt, "spotify")}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<circle className={css.shape} cx="12" cy="12" r="10.5" />
					<path
						className={css.mark}
						d="M6.8 9.4c3.6-1.1 7.6-.8 10.6.9M7.4 12.5c2.9-.8 6-.5 8.6.8M8 15.4c2.3-.5 4.5-.3 6.5.6"
					/>
				</svg>
			</button>
			<button
				type="button"
				title="Find on YouTube"
				onClick={(evt) => search(evt, "youtube")}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<rect
						className={css.shape}
						x="1.5"
						y="5"
						width="21"
						height="14"
						rx="4.2"
					/>
					<path className={css.markFill} d="M10 9v6l5.2-3z" />
				</svg>
			</button>
			<button
				type="button"
				title="Find on Bandcamp"
				onClick={(evt) => search(evt, "bandcamp")}
			>
				{/* Bandcamp's slanted parallelogram: an outline that fills in. */}
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path className={css.shape} d="M1.5 18 7.8 6h14.7l-6.3 12z" />
				</svg>
			</button>
		</div>
	)
}

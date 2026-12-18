import classnames from "classnames"
import type { ReactNode } from "react"

import type { LiveTrack } from "~/app/live-tracks"
import type { ChannelInfo } from "./lib/live"

import { Indicator } from "./indicator"
import { PlayButton } from "./play"
import { Sheet } from "./sheet"
import { Tracklist } from "./tracklist/index"

import css from "./channel.module.css"

type Props = {
	info?: ChannelInfo
	channel: 1 | 2
	onPlay: () => void
	onStop: () => void
	playing: boolean
	tracks: LiveTrack[]
	open: boolean
	onOpenChange: (open: boolean) => void
	corner?: ReactNode
}

export function Channel(props: Props) {
	const { info, channel, onPlay, onStop, playing, open, onOpenChange } = props

	const { name, image, starts, ends, location } = info?.now ?? {}

	function handleClick() {
		if (playing) {
			onStop()
		} else {
			onPlay()
		}
	}

	const tracklist = props.tracks
		.filter((track) => track.stream === channel)
		.map(function (track, index, arr) {
			const prev = arr[index - 1]
			return {
				title: track.title,
				artist: track.artists.join(", "),
				start: track.startTime.getTime(),
				end: prev ? prev.startTime.getTime() + 100 : null,
			}
		})
		.filter((track) => track.title !== "")

	if (!info) {
		return null
	}

	const front = (
		<div className={classnames(css.channel, playing && css.playing)}>
			<img src={image} className={css.image} draggable={false} />
			<button type="button" className={css.header} onClick={handleClick}>
				<div className={css.ch}>
					{channel}
					<PlayButton playing={playing} className={css.play} />
				</div>
				<div>
					<div className={css.live}>
						Live Now <Indicator />
					</div>
					<div>
						{formatTime(starts)} &ndash; {formatTime(ends)}
					</div>
				</div>
			</button>
			<div className={css.footer}>
				<div className={css.location}>{location}</div>
				<br />
				<span className={css.name}>{name}</span>
			</div>
		</div>
	)

	return (
		<Sheet
			front={front}
			title={
				<>
					<span className={css.badge}>{channel}</span>
					<span className={css.panelName}>{name}</span>
				</>
			}
			tab={`${tracklist.length} ${tracklist.length === 1 ? "track" : "tracks"}`}
			panel={
				tracklist.length > 0 ? (
					<Tracklist
						position={Date.now()}
						formatPosition={formatTime}
						tracklist={tracklist}
						omitCurrent
					/>
				) : null
			}
			open={open}
			onOpenChange={onOpenChange}
			corner={props.corner}
		/>
	)
}

function formatTime(date: Date | number | undefined): string {
	if (!date) {
		return ""
	}

	return new Date(date).toLocaleTimeString("en-GB", {
		hour: "2-digit",
		minute: "2-digit",
	})
}

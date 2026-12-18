import classnames from "classnames"
import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

import "./global.css"

import { type Stream, streams } from "~/lib/stream"

import { electron, isWindows } from "./electron"
import { useLiveInfo } from "./lib/live"
import { useLiveTracks } from "./lib/live-tracks"
import { useMixtapes } from "./lib/mixtapes"
import { usePreferences } from "./lib/preferences"
import { useEvent } from "./lib/use-event"
import { useKeydown } from "./lib/use-keydown"
import { useMediaKeys } from "./lib/use-media-keys"
import { useOffline } from "./lib/use-offline"
import { useSwipe } from "./lib/use-swipe"

import { useMetadata } from "./metadata"

import type { ShowInfo } from "../app/show"
import { Arrow } from "./arrow"
import { Channel as ChannelCard } from "./channel"
import { Chat } from "./chat"
import { Help } from "./help"
import { Login } from "./login"
import { Mixcloud } from "./mixcloud"
import { Mixtapes } from "./mixtapes"
import { Notifications } from "./notifications"
import { Offline } from "./offline"
import { Player } from "./player"
import { SheetMotion } from "./sheet"
import { Show } from "./show"
import { Slide, Slider } from "./slider"
import { Soundcloud } from "./soundcloud"
import { Splash } from "./splash"
import { Tracklist } from "./tracklist"
import { Volume } from "./volume"

import css from "./app.module.css"

type Channel = Stream | "mixtape" | "show"

const channelToIndex: Record<Channel, number> = {
	1: 0,
	2: 1,
	mixtape: 2,
	show: 3,
}

const indexToChannel: Channel[] = [1, 2, "mixtape", "show"]

// How long the dial has to rest after scrolling before its mixtape loads.
const DIAL_SETTLE_MS = 350

export function App() {
	const [route, setRoute] = useState<"app" | "login">("app")

	useEvent("login", () => setRoute("login"), [setRoute])
	useEvent("close", () => setRoute("app"), [setRoute])

	const handleLoginClose = useCallback(function () {
		setRoute("app")
	}, [])

	return (
		<>
			<NTS />
			<Login onClose={handleLoginClose} show={route === "login"} />
			<Notifications />
		</>
	)
}

export function NTS() {
	const [show, setShow] = useState<ShowInfo | null>(null)
	const { preferences, updatePreferences } = usePreferences()

	const [index, setIndex] = useState<number>(0)
	const [playing, setPlaying] = useState<Channel | null>(null)
	const [isOpen, setIsOpen] = useState(document.hasFocus())
	const [isShowingHelp, setIsShowingHelp] = useState(false)
	const [duration, setDuration] = useState(0)
	const [position, setPosition] = useState(0)
	const [looped, setLooped] = useState(0)
	const isOffline = useOffline()
	const live = useLiveInfo({ skip: isOffline })
	const mixtapes = useMixtapes({ skip: isOffline })
	// The mixtape the dial points at.
	const mixtape =
		mixtapes.data?.find((m) => m.alias === preferences.mixtape) ??
		mixtapes.data?.[0] ??
		null
	// The mixtape actually loaded and heard. Turning the dial by scrolling
	// or with the arrow keys passes many mixtapes in a moment; loading each
	// one's stream in turn used up the connections until the last one stalled
	// in silence. So the sound follows the dial once it rests.
	const [heardAlias, setHeardAlias] = useState<string | null>(null)
	const heard = mixtapes.data?.find((m) => m.alias === heardAlias) ?? mixtape ?? null
	const settling = useRef<ReturnType<typeof setTimeout> | null>(null)
	useEffect(() => () => clearTimeout(settling.current ?? undefined), [])
	useMetadata(playing, show, live, heard)

	// Picking a mixtape plays it, like tuning a radio: a click straight away,
	// a turn of the dial once it rests. Only these do: swiping to the card
	// or opening the window doesn't start anything.
	const selectMixtape = useCallback(
		function (alias: string, how: "turn" | "pick" = "pick") {
			updatePreferences((prefs) => ({ ...prefs, mixtape: alias }))
			clearTimeout(settling.current ?? undefined)
			function tune() {
				setHeardAlias(alias)
				setPlaying("mixtape")
			}
			if (how === "pick") {
				tune()
				return
			}
			settling.current = setTimeout(tune, DIAL_SETTLE_MS)
		},
		[updatePreferences],
	)

	const setVolume = useCallback(
		function (fn: (volume: number) => number) {
			updatePreferences((prefs) => ({ ...prefs, volume: fn(prefs.volume) }))
		},
		[updatePreferences],
	)

	const tracks1 = useLiveTracks(1)
	const tracks2 = useLiveTracks(2)

	// Which card has its tracklist panel open, if any.
	const [panel, setPanel] = useState<Channel | null>(null)
	const current = indexToChannel[index]
	const hasPanel =
		current === "show"
			? Boolean(show)
			: current === "mixtape"
				? false
				: (current === 1 ? tracks1 : tracks2).some(
						(track) => track.stream === current && track.title,
					)

	const toggleTracklist = useCallback(
		function () {
			if (hasPanel) {
				setPanel((open) => (open === current ? null : current))
				return
			}
			if (current === 1 || current === 2) {
				// No tracks here: fall back to the tracklist on nts.live.
				electron.send("tracklist", current)
			}
		},
		[hasPanel, current],
	)

	const handlePanel = useCallback(function (channel: Channel, open: boolean) {
		setPanel((curr) => (open ? channel : curr === channel ? null : curr))
	}, [])

	// Switching cards lands on the front of the next one, unless the switch
	// was asked to open its tracklist (clicking the song in the menu bar).
	const openPanelAfterSwitch = useRef<Channel | null>(null)
	// biome-ignore lint/correctness/useExhaustiveDependencies: reset when the card changes
	useEffect(
		function () {
			setPanel(openPanelAfterSwitch.current)
			openPanelAfterSwitch.current = null
		},
		[index],
	)

	// The episode card is only there once an episode has been loaded.
	const cards = show ? indexToChannel.length : indexToChannel.length - 1
	const next = useCallback(
		function () {
			setIndex((idx) => (idx + 1) % cards)
		},
		[cards],
	)

	const prev = useCallback(
		function () {
			setIndex((idx) => (cards + idx - 1) % cards)
		},
		[cards],
	)

	// Drop an episode link (or a webloc file) anywhere on the window to load
	// it, as on the menu bar logo. Without this, Electron would navigate the
	// window to a dropped link.
	useEffect(function () {
		function over(evt: DragEvent) {
			evt.preventDefault()
		}
		function drop(evt: DragEvent) {
			evt.preventDefault()
			const data = evt.dataTransfer
			const file = data?.files[0]
			if (file) {
				electron.send("drop-file", electron.pathForFile(file))
				return
			}
			const url = (data?.getData("text/uri-list") || data?.getData("text/plain"))
				?.split("\n")
				.find((line) => line && !line.startsWith("#"))
				?.trim()
			if (url) {
				electron.send("drop-url", url)
			}
		}
		window.addEventListener("dragover", over)
		window.addEventListener("drop", drop)
		return function () {
			window.removeEventListener("dragover", over)
			window.removeEventListener("drop", drop)
		}
	}, [])

	const togglePlaying = useCallback(
		function () {
			if (isOffline) {
				return
			}

			setPlaying((playing) => (playing ? null : indexToChannel[index]))
		},
		[index, isOffline],
	)

	const stop = useCallback(function (channel: Channel) {
		setPlaying((curr) => (curr === channel ? null : curr))
	}, [])

	const stopAll = useCallback(function () {
		setPlaying(null)
	}, [])

	const seek = useCallback(
		function (pos: number) {
			setPosition(pos)
			if (pos < position) {
				setLooped((x) => x + 1)
			}
		},
		[position],
	)

	const close = useCallback(function () {
		electron.send("close")
	}, [])

	const handleEscape = useCallback(
		function () {
			// Close an open tracklist first, then the window.
			if (panel !== null) {
				setPanel(null)
				return
			}
			close()
		},
		[panel, close],
	)

	useEffect(
		function () {
			electron.send("playing", playing)
		},
		[playing],
	)

	// Keep the menu bar icon's Infinite Mixtapes menu up to date.
	useEffect(
		function () {
			electron.send("mixtapes", {
				list: (mixtapes.data ?? []).map((m) => ({ alias: m.alias, title: m.title })),
				selected: mixtape?.alias ?? null,
				playing: playing === "mixtape",
				// For its button below the song on Windows.
				dial: mixtape
					? { title: mixtape.title, icon: mixtape.icon, color: mixtape.color }
					: null,
				// For the menu bar song: its name, icon and track feed.
				current: heard
					? {
							title: heard.title,
							icon: heard.icon,
							stream: heard.stream,
							color: heard.color,
						}
					: null,
			})
		},
		[mixtapes.data, mixtape, heard, playing],
	)

	const increaseVolume = useCallback(
		function () {
			setVolume((v: number): number => clamp(0, 1, v + 0.1))
		},
		[setVolume],
	)

	const decreaseVolume = useCallback(
		function () {
			setVolume((v: number): number => clamp(0, 1, v - 0.1))
		},
		[setVolume],
	)

	useKeydown("ArrowRight", next)
	useKeydown("ArrowLeft", prev)
	useSwipe({ onSwipeLeft: next, onSwipeRight: prev })
	useKeydown("?", () => setIsShowingHelp((x) => !x))
	useKeydown(" ", togglePlaying, [playing, index])
	useKeydown("Escape", handleEscape, [handleEscape])
	useKeydown("t", toggleTracklist, [toggleTracklist])
	useKeydown("c", () => electron.send("chat", indexToChannel[index]), [index])
	useKeydown("1", () => setPlaying(playing === 1 ? null : 1), [playing])
	useKeydown("2", () => setPlaying(playing === 2 ? null : 2), [playing])
	useKeydown("+", increaseVolume)
	useKeydown("-", decreaseVolume)

	// Up and down turn the dial on the mixtapes card (down is next, like
	// scrolling), and change the volume everywhere else.
	const onMixtapes = indexToChannel[index] === "mixtape"
	const turnDial = useCallback(
		function (by: number) {
			const list = mixtapes.data
			if (!list?.length) {
				return
			}
			const at = Math.max(
				0,
				list.findIndex((m) => m.alias === mixtape?.alias),
			)
			const { length } = list
			selectMixtape(list[(((at + by) % length) + length) % length].alias, "turn")
		},
		[mixtapes.data, mixtape, selectMixtape],
	)
	useKeydown("ArrowUp", () => (onMixtapes ? turnDial(-1) : increaseVolume()), [
		onMixtapes,
		turnDial,
		increaseVolume,
	])
	useKeydown("ArrowDown", () => (onMixtapes ? turnDial(1) : decreaseVolume()), [
		onMixtapes,
		turnDial,
		decreaseVolume,
	])

	useEvent(
		"play-mixtape",
		function (alias: string | null) {
			if (alias === null) {
				stop("mixtape")
				return
			}
			selectMixtape(alias)
			setPlaying("mixtape")
			setIndex(channelToIndex.mixtape)
		},
		[selectMixtape, stop],
	)

	// Scrolling over the mixtape button on Windows turns the dial. Right away,
	// so that the next click of the wheel counts on from here.
	useEvent("turn-mixtape", (by: number) => flushSync(() => turnDial(by)), [turnDial])

	// The menu bar's 1 and 2 buttons and the menu's live channel items.
	useEvent(
		"play-channel",
		function (channel: Stream) {
			if (isOffline) {
				return
			}
			setPlaying((curr) => (curr === channel ? null : channel))
			setIndex(channelToIndex[channel])
		},
		[isOffline],
	)

	// Clicking the song in the menu bar opens that channel's tracklist.
	useEvent(
		"show-tracklist",
		function (channel: Stream) {
			openPanelAfterSwitch.current = channel
			setJumpToPanel(true)
			setIndex(channelToIndex[channel])
			setPanel(channel)
		},
		[],
	)

	// Opening from the song jumps straight to the tracklist, without the
	// scroll animation; animate again once the window is up.
	const [jumpToPanel, setJumpToPanel] = useState(false)
	useEffect(
		function () {
			if (!jumpToPanel) {
				return
			}
			const timer = setTimeout(() => setJumpToPanel(false), 600)
			return () => clearTimeout(timer)
		},
		[jumpToPanel],
	)

	// Clicking the song in the menu bar while the window is open: go to that
	// channel's tracklist, or close if it is already showing.
	useEvent(
		"song-click",
		function (channel: 1 | 2 | "mixtape") {
			// A mixtape has no tracklist: show its card, or close if it's there.
			if (channel === "mixtape") {
				if (index === channelToIndex.mixtape) {
					electron.send("close")
				} else {
					setIndex(channelToIndex.mixtape)
				}
				return
			}
			const idx = channelToIndex[channel]
			if (index === idx && panel === channel) {
				electron.send("close")
				return
			}
			if (index !== idx) {
				openPanelAfterSwitch.current = channel
				setIndex(idx)
			}
			setPanel(channel)
		},
		[index, panel],
	)

	// Clicking the playing channel in the menu bar while the window is open: go
	// back to its photo, or close if it is already showing.
	useEvent(
		"channel-click",
		function (channel: Stream | "mixtape") {
			const idx = channelToIndex[channel]
			if (index !== idx) {
				setIndex(idx)
			} else if (panel === channel) {
				setPanel(null)
			} else {
				electron.send("close")
			}
		},
		[index, panel],
	)

	// "Help" in the menu opens the help screen.
	useEvent("show-help", () => setIsShowingHelp(true), [])

	// Right-clicking the menu bar's 1 or 2 opens the window on that card.
	useEvent(
		"show-channel",
		function (channel: Stream | "mixtape") {
			setIndex(channelToIndex[channel])
		},
		[],
	)

	// Tell the menu what's on, for its "NTS 1 <show>" items.
	useEffect(
		function () {
			electron.send("live-names", {
				1: live.data?.channel1.now.name ?? null,
				2: live.data?.channel2.now.name ?? null,
			})
		},
		[live.data],
	)

	// Keyboard media keys, headphone buttons and Control Center.
	const playSource = useCallback(
		function (source: Channel) {
			if (isOffline) {
				return
			}
			setPlaying(source)
			setIndex(channelToIndex[source])
		},
		[isOffline],
	)
	useMediaKeys<Channel>({
		playing,
		sources: show ? [1, 2, "mixtape", "show"] : [1, 2, "mixtape"],
		fallback: 1,
		play: playSource,
		stop: stopAll,
	})

	useEvent("open-show", async function (show: ShowInfo) {
		setShow(show)
		setPlaying("show")
		setIndex(channelToIndex.show)
		setPosition(0)
		setLooped(0)
	})

	// Clicking the NTS logo while the window is open from 1, 2 or the song:
	// scroll back up from a tracklist (after which the next click closes),
	// close if it's on the 1 or 2 photo, or otherwise a quick dim and back to
	// show the click landed (a placeholder).
	useEvent(
		"logo-click",
		function () {
			if (panel !== null) {
				setPanel(null)
				// The window now answers to the logo: another click closes it.
				electron.send("logo-scrolled")
				return
			}
			if (index === channelToIndex[1] || index === channelToIndex[2]) {
				electron.send("close")
				return
			}
			document.body.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], {
				duration: 240,
				easing: "ease-out",
			})
		},
		[panel, index],
	)

	useEvent("open", async function () {
		setIsOpen(true)
		// Tell the app once this state has been drawn, so it can show the
		// window without a stale frame: two frames, so the paint has happened.
		requestAnimationFrame(() => requestAnimationFrame(() => electron.send("drawn")))
	})

	useEvent(
		"close",
		function () {
			setIsOpen(false)
			setPanel(null)

			if (!playing) {
				return
			}

			// Move the slider to the item that is currently playing
			const idx = channelToIndex[playing]
			setIndex(idx)
		},
		[playing],
	)

	useEffect(
		function () {
			if (isOffline) {
				stopAll()
			}
		},
		[isOffline, stopAll],
	)

	const handleShowPlay = useCallback(function () {
		setPlaying("show")
	}, [])

	const handleShowStop = useCallback(
		function () {
			stop("show")
		},
		[stop],
	)

	const handleShowLoad = useCallback(function (dur: number) {
		setDuration(Math.round(dur))
	}, [])

	const handleShowProgress = useCallback(function (pos: number) {
		setPosition(Math.round(pos))
	}, [])

	// The chat and tracklist buttons, in a box in the photo's top right corner.
	// They're part of the card, so they scroll away with it.
	function corner(channel: 1 | 2 | "show") {
		return (
			<div className={css.corner}>
				{channel !== "show" && <Chat channel={channel} />}
				<Tracklist disabled={false} onClick={toggleTracklist} />
			</div>
		)
	}

	return (
		<>
			<Splash hide={!live.loading} />
			<SheetMotion.Provider value={isOpen && !jumpToPanel}>
				<Slider
					index={index}
					animate={isOpen && !jumpToPanel}
					onNext={next}
					onPrev={prev}
				>
					<Slide>
						<ChannelCard
							info={live.data?.channel1}
							channel={1}
							open={panel === 1}
							onOpenChange={(open) => handlePanel(1, open)}
							corner={corner(1)}
							playing={playing === 1}
							onPlay={() => setPlaying(1)}
							onStop={stopAll}
							tracks={tracks1}
						/>
					</Slide>
					<Slide>
						<ChannelCard
							info={live.data?.channel2}
							channel={2}
							open={panel === 2}
							onOpenChange={(open) => handlePanel(2, open)}
							corner={corner(2)}
							playing={playing === 2}
							onPlay={() => setPlaying(2)}
							onStop={stopAll}
							tracks={tracks2}
						/>
					</Slide>
					<Slide>
						<Mixtapes
							mixtapes={mixtapes}
							selected={mixtape?.alias ?? null}
							onSelect={selectMixtape}
							playing={playing === "mixtape"}
							onPlay={() => setPlaying("mixtape")}
							onStop={stopAll}
						/>
					</Slide>
					{show && (
						<Slide>
							<Show
								open={panel === "show"}
								onOpenChange={(open) => handlePanel("show", open)}
								corner={show ? corner("show") : undefined}
								show={show}
								onPlay={() => setPlaying("show")}
								onStop={stopAll}
								onSeek={seek}
								playing={playing === "show"}
								duration={duration}
								position={position}
							/>
						</Slide>
					)}
				</Slider>
			</SheetMotion.Provider>
			{/* The side chevrons belong to the cards, not over a tracklist. */}
			{panel === null && (
				<>
					<button
						type="button"
						onClick={prev}
						className={classnames(css.prev, isWindows && css.visible)}
						data-drag
					>
						<Arrow direction="left" />
					</button>
					<button
						type="button"
						onClick={next}
						className={classnames(css.next, isWindows && css.visible)}
						data-drag
					>
						<Arrow direction="right" />
					</button>
				</>
			)}
			<Player
				src={streams[1]}
				playing={playing === 1}
				onPlay={() => setPlaying(1)}
				onStop={() => stop(1)}
				volume={preferences.volume}
			/>
			<Player
				src={streams[2]}
				playing={playing === 2}
				onPlay={() => setPlaying(2)}
				onStop={() => stop(2)}
				volume={preferences.volume}
			/>
			{heard && (
				<Player
					key={heard.alias}
					src={heard.stream}
					playing={playing === "mixtape"}
					onPlay={() => setPlaying("mixtape")}
					onStop={() => stop("mixtape")}
					volume={preferences.volume}
				/>
			)}
			{show?.source?.source === "mixcloud" && (
				<Mixcloud
					key={`${show?.source?.url}_${looped}_mixcloud`}
					show={show}
					playing={playing === "show"}
					onPlay={handleShowPlay}
					onStop={handleShowStop}
					onLoad={handleShowLoad}
					onProgress={handleShowProgress}
					position={position}
					volume={preferences.volume}
				/>
			)}
			{show?.source?.source === "soundcloud" && (
				<Soundcloud
					key={`${show?.source?.url}_soundcloud`}
					show={show}
					playing={playing === "show"}
					onPlay={handleShowPlay}
					onStop={handleShowStop}
					onLoad={handleShowLoad}
					onProgress={handleShowProgress}
					position={position}
					volume={preferences.volume}
				/>
			)}
			<Offline hide={!isOffline} />
			<Help hide={!isShowingHelp} onHide={() => setIsShowingHelp(false)} />
			<Volume volume={preferences.volume} />
		</>
	)
}

function clamp(min: number, max: number, number: number): number {
	return Math.min(max, Math.max(min, number))
}

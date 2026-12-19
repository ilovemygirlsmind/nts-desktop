import { type IpcMainInvokeEvent, type WebContents, ipcMain } from "electron"
import { FirebaseError, type FirebaseOptions, initializeApp } from "firebase/app"
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth"
import {
	type DocumentData,
	type Firestore,
	type QuerySnapshot,
	collection,
	getDocsFromServer,
	getFirestore,
	limit,
	onSnapshot,
	orderBy,
	query,
	where,
} from "firebase/firestore"

import type { LoginProblem, LoginResult } from "~/lib/login"
import { type Stream, pathnameToStream, streamToPathname } from "~/lib/stream"

import * as credentials from "./credentials"

const LIMIT = 15

// How long to wait before trying the saved login again.
const RETRY_MS = 30 * 1000

// @ts-expect-error
const config: FirebaseOptions | null = FIREBASE_CONFIG

// The Firebase config lives in the git-crypt encrypted .env. Builds without it
// get `null` here, and the live tracklist is disabled.
const app = config ? initializeApp(config) : null
const auth = app ? getAuth(app) : null
const store = app ? getFirestore(app) : null

export type LiveTrack = {
	title: string
	stream: Stream | null
	artists: string[]
	startTime: Date
}

type Handler = (err: Error | null, res: LiveTrack[] | null) => void

function liveTracksQuery(store: Firestore, stream: 1 | 2 | string, count: number) {
	return query(
		collection(store, "live_tracks"),
		// A live channel, or a mixtape's own stream path, like "/mixtape34".
		where(
			"stream_pathname",
			"==",
			typeof stream === "string" ? stream : streamToPathname(stream),
		),
		orderBy("start_time", "desc"),
		limit(count),
	)
}

async function liveTracks(stream: 1 | 2 | string, fn: Handler): Promise<() => void> {
	if (!store) {
		return () => {}
	}

	const qry = liveTracksQuery(store, stream, LIMIT)

	function handleSnapshot(snapshot: QuerySnapshot<DocumentData, DocumentData>) {
		const res: LiveTrack[] = []
		// biome-ignore lint/complexity/noForEach: we can't use for of here
		snapshot.forEach(function (doc) {
			const data = doc.data()
			res.push({
				title: data.song_title,
				artists: data.artist_names,
				stream: pathnameToStream(data.stream_pathname),
				startTime: data.start_time.toDate(),
			})
		})
		fn(null, res)
	}

	function handleError(err: Error) {
		fn(err, null)
	}

	return onSnapshot(qry, handleSnapshot, handleError)
}

export class NTSLiveTracks {
	webContents: WebContents

	unsubscribe: null | (() => void)
	previous: {
		stream1: LiveTrack[]
		stream2: LiveTrack[]
	}

	creds: credentials.Credentials | null = null

	/** Called when NTS no longer accepts the saved login. */
	onRejected: (() => void) | null = null

	/** Called with every update, as well as sending it to the window. */
	onUpdate: ((stream: 1 | 2 | "mixtape", tracks: LiveTrack[]) => void) | null = null

	/** The mixtape followed for the menu bar song: its stream path and tracks. */
	mixtape: { pathname: string; tracks: LiveTrack[] } | null = null
	stopMixtape: (() => void) | null = null

	/**
	 * Follows the songs NTS identifies on one mixtape's stream, or stops with
	 * null. NTS identifies mixtape tracks just as it does on 1 and 2.
	 */
	async followMixtape(pathname: string | null) {
		if (this.mixtape?.pathname === pathname) {
			return
		}
		this.stopMixtape?.()
		this.stopMixtape = null
		this.mixtape = pathname ? { pathname, tracks: [] } : null
		this.onUpdate?.("mixtape", [])
		if (!pathname) {
			return
		}
		const stop = await liveTracks(pathname, (err, res) => {
			if (err) {
				console.warn(err)
				return
			}
			// Ignore a late answer for a mixtape no longer followed.
			if (!res || this.mixtape?.pathname !== pathname) {
				return
			}
			this.mixtape.tracks = res
			this.onUpdate?.("mixtape", res)
		})
		if (this.mixtape?.pathname === pathname) {
			this.stopMixtape = stop
		} else {
			stop()
		}
	}

	constructor(webContents: WebContents) {
		this.webContents = webContents
		this.unsubscribe = null
		this.previous = {
			stream1: [],
			stream2: [],
		}

		ipcMain.handle("login-credentials", this._handleLogin.bind(this))
	}

	async init() {
		this.creds = await credentials.read()
		// In the background: the app shouldn't wait for it, or need it.
		void this.restore()
	}

	async logout() {
		this.unsubscribe?.()
		this.creds = null
		if (auth) {
			await signOut(auth)
		}
		await credentials.clear()
		// Songs from before shouldn't linger.
		this.previous = { stream1: [], stream2: [] }
		this.sync()
		this.onUpdate?.(1, [])
	}

	async subscribe() {
		// Already listening: don't open a second subscription.
		if (this.unsubscribe) {
			return
		}
		const strm1 = await liveTracks(1, (err, res) => {
			if (err) {
				console.warn(err)
				return
			}
			if (!res) {
				return
			}

			this.webContents.send("live-tracks-1", res)
			this.previous.stream1 = res
			this.onUpdate?.(1, res)
		})

		const strm2 = await liveTracks(2, (err, res) => {
			if (err) {
				console.warn(err)
				return
			}
			if (!res) {
				return
			}

			this.previous.stream2 = res
			this.webContents.send("live-tracks-2", res)
			this.onUpdate?.(2, res)
		})

		this.unsubscribe = () => {
			this.unsubscribe = null
			strm1()
			strm2()
		}
	}

	async sync() {
		this.webContents.send("live-tracks-1", this.previous.stream1)
		this.webContents.send("live-tracks-2", this.previous.stream2)
	}

	/**
	 * Logs in with the saved login. Without a connection it keeps trying, and
	 * the app works without live tracks in the meantime.
	 */
	async restore() {
		const creds = this.creds
		if (!creds || !auth) {
			return
		}
		try {
			await signInWithEmailAndPassword(auth, creds.email, creds.password)
		} catch (err) {
			const reason = problem(err)
			console.warn("Could not log in with the saved login:", reason)
			if (this.creds !== creds) {
				// Logged in or out by hand in the meantime.
				return
			}
			if (reason === "rejected") {
				// The password changed, most likely.
				await this.logout()
				this.onRejected?.()
			} else {
				setTimeout(() => void this.restore(), RETRY_MS)
			}
			return
		}
		if (this.creds === creds) {
			this.restart()
		}
	}

	/** Listens again: listening from before a login is refused for good. */
	restart() {
		if (this.unsubscribe) {
			this.unsubscribe()
			void this.subscribe()
		}
		const pathname = this.mixtape?.pathname
		if (pathname) {
			void this.followMixtape(null).then(() => this.followMixtape(pathname))
		}
	}

	async _handleLogin(
		_evt: IpcMainInvokeEvent,
		data: { email: string; password: string },
	): Promise<LoginResult> {
		if (!auth) {
			return { ok: false, reason: "unavailable" }
		}
		const { email, password } = data
		try {
			await signInWithEmailAndPassword(auth, email, password)
		} catch (err) {
			return { ok: false, reason: problem(err) }
		}
		this.creds = { email, password }
		await credentials.write(this.creds)
		this.restart()
		return { ok: true, supporter: await seesLiveTracks() }
	}
}

/** Whether NTS shares live tracks with this account, or null if it can't tell. */
async function seesLiveTracks(): Promise<boolean | null> {
	if (!store) {
		return null
	}
	try {
		await getDocsFromServer(liveTracksQuery(store, 1, 1))
		return true
	} catch (err) {
		return code(err) === "permission-denied" ? false : null
	}
}

function code(err: unknown): string {
	return err instanceof FirebaseError ? err.code : ""
}

function problem(err: unknown): LoginProblem {
	switch (code(err)) {
		case "auth/invalid-credential":
		case "auth/invalid-login-credentials":
		case "auth/wrong-password":
		case "auth/user-not-found":
		case "auth/invalid-email":
		case "auth/user-disabled":
			return "rejected"
		case "auth/network-request-failed":
			return "offline"
		case "auth/too-many-requests":
			return "wait"
		default:
			return "unknown"
	}
}

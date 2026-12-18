import path from "node:path"
import { BrowserWindow, type Rectangle, ipcMain, screen } from "electron"

import { MARGIN, TASKBAR_HEIGHT } from "./windows"

/**
 * The song playing now, in a small box over the tray: Windows' answer to the
 * song in the Mac's menu bar, as the tray only holds icons.
 */

/** Where the strip was dragged to. The edge is the one that stays put when a
 * longer or shorter song changes its width. */
export type StripPlace = { edge: "left" | "right"; x: number; y: number }

type Handlers = {
	onClick: () => void
	onMenu: () => void
	onMoved: (place: StripPlace) => void
}

// Windows makes no window lower than 39 pixels, so fill that out evenly.
const PADDING = { x: 8, y: 6 }

const page = `<!doctype html>
<meta charset="utf-8">
<style>
	html, body { margin: 0; height: 100%; overflow: hidden; background: black; }
	body { display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; }
	body:hover { background: #262626; }
	img { display: block; pointer-events: none; }
</style>
<img id="song" alt="">
<script>
	const song = document.getElementById("song")
	electron.addListener("strip-song", (_evt, { url, width, height, title }) => {
		song.src = url
		song.style.width = width + "px"
		song.style.height = height + "px"
		song.alt = document.body.title = title
	})
	let press = null
	let dragging = false
	addEventListener("pointerdown", (evt) => {
		if (evt.button !== 0) return
		press = { x: evt.screenX, y: evt.screenY }
		dragging = false
		document.body.setPointerCapture(evt.pointerId)
		electron.send("strip-press")
	})
	addEventListener("pointermove", (evt) => {
		if (!press) return
		if (!dragging && Math.hypot(evt.screenX - press.x, evt.screenY - press.y) < 5) return
		dragging = true
		electron.send("strip-drag")
	})
	addEventListener("pointerup", (evt) => {
		if (!press || evt.button !== 0) return
		press = null
		electron.send(dragging ? "strip-drop" : "strip-click")
	})
	addEventListener("pointercancel", () => {
		if (press && dragging) electron.send("strip-drop")
		press = null
	})
	addEventListener("contextmenu", (evt) => {
		evt.preventDefault()
		electron.send("strip-menu")
	})
</script>`

export class SongStrip {
	window: BrowserWindow
	ready: Promise<void>
	place: StripPlace | null
	size = { width: 1, height: 1 }
	/** Where in the strip it was pressed, while it's dragged. */
	grip = { x: 0, y: 0 }
	dragging = false

	constructor(place: StripPlace | null, handlers: Handlers) {
		this.place = place
		this.window = new BrowserWindow({
			...this.size,
			show: false,
			frame: false,
			// Square, like the rest of NTS.
			thickFrame: false,
			resizable: false,
			minimizable: false,
			maximizable: false,
			skipTaskbar: true,
			alwaysOnTop: true,
			// Clicking it leaves the focus, and so the player's window, alone.
			focusable: false,
			backgroundColor: "#000000",
			webPreferences: {
				nodeIntegration: false,
				contextIsolation: true,
				sandbox: true,
				preload: path.resolve(__dirname, "preload.js"),
			},
		})
		this.ready = this.window.loadURL(
			`data:text/html;charset=utf-8,${encodeURIComponent(page)}`,
		)

		const on = (name: string, handler: () => void) => {
			ipcMain.removeAllListeners(name)
			ipcMain.on(name, handler)
		}
		on("strip-click", handlers.onClick)
		on("strip-menu", handlers.onMenu)
		on("strip-press", () => {
			this.dragging = false
			const at = screen.getCursorScreenPoint()
			const { x, y } = this.window.getBounds()
			this.grip = { x: at.x - x, y: at.y - y }
		})
		on("strip-drag", () => {
			this.dragging = true
			const at = screen.getCursorScreenPoint()
			this.setPosition(at.x - this.grip.x, at.y - this.grip.y)
		})
		on("strip-drop", () => {
			this.dragging = false
			const { x, y, width } = this.window.getBounds()
			const { bounds } = screen.getDisplayMatching(this.window.getBounds())
			const isRight = x + width / 2 > bounds.x + bounds.width / 2
			this.place = {
				edge: isRight ? "right" : "left",
				x: isRight ? x + width : x,
				y,
			}
			// The song may have changed, and its width, on the way.
			this.settle()
			handlers.onMoved(this.place)
		})
	}

	getBounds(): Rectangle {
		return this.window.getBounds()
	}

	isVisible(): boolean {
		return !this.window.isDestroyed() && this.window.isVisible()
	}

	/** Shows a song, drawn as an image of the given size. */
	async show(url: string, image: { width: number; height: number }, title: string) {
		await this.ready
		if (this.window.isDestroyed()) {
			return
		}
		this.window.webContents.send("strip-song", { url, ...image, title })
		this.size = {
			width: Math.ceil(image.width) + PADDING.x * 2,
			height: Math.ceil(image.height) + PADDING.y * 2,
		}
		if (!this.dragging) {
			this.settle()
		}
		if (!this.window.isVisible()) {
			this.window.showInactive()
		}
	}

	destroy() {
		if (!this.window.isDestroyed()) {
			this.window.destroy()
		}
	}

	/** Back to its own corner, over the tray. */
	resetPlace() {
		this.place = null
		this.settle()
	}

	/** Puts the strip where it belongs, for its size. */
	settle() {
		const { width, height } = this.size
		if (this.place) {
			const { edge, x, y } = this.place
			this.setPosition(edge === "right" ? x - width : x, y)
			return
		}
		const { workArea, bounds } = screen.getPrimaryDisplay()
		const bottom = Math.min(
			workArea.y + workArea.height,
			bounds.y + bounds.height - TASKBAR_HEIGHT,
		)
		this.setPosition(
			workArea.x + workArea.width - width - MARGIN,
			bottom - height - MARGIN,
		)
	}

	/** Moves the strip, keeping all of it on the screen. */
	setPosition(x: number, y: number) {
		const { width, height } = this.size
		const at = { x: Math.round(x), y: Math.round(y), width, height }
		const { bounds } = screen.getDisplayMatching(at)
		this.window.setBounds({
			...at,
			x: Math.max(bounds.x, Math.min(bounds.x + bounds.width - width, at.x)),
			y: Math.max(bounds.y, Math.min(bounds.y + bounds.height - height, at.y)),
		})
	}
}

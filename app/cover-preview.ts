import { BrowserWindow, type Tray, screen } from "electron"

const SIZE = 200
const GAP = 8
// Not for a pointer just passing by.
const DELAY_MS = 200

/** Mac: the cover at a good size, while the pointer is on it in the menu bar. */
export class CoverPreview {
	window: BrowserWindow | null = null
	timer: ReturnType<typeof setTimeout> | null = null

	show(cover: string, tray: Tray) {
		this.hide()
		this.timer = setTimeout(() => void this.open(cover, tray), DELAY_MS)
	}

	async open(cover: string, tray: Tray) {
		const window = new BrowserWindow({
			width: SIZE,
			height: SIZE,
			show: false,
			frame: false,
			resizable: false,
			// It takes neither the focus nor clicks.
			focusable: false,
			skipTaskbar: true,
			// macOS rounds a window's corners a lot: a sleeve's are nearly square,
			// so the page draws its own.
			roundedCorners: false,
			transparent: true,
			webPreferences: {
				nodeIntegration: false,
				contextIsolation: true,
				sandbox: true,
				javascript: false,
			},
		})
		this.window = window
		window.setIgnoreMouseEvents(true)
		window.setAlwaysOnTop(true, "pop-up-menu")
		const page = `<body style="margin:0"><img src="${cover}" style="display:block;width:100vw;height:100vh;border-radius:3px">`
		await window
			.loadURL(`data:text/html,${encodeURIComponent(page)}`)
			.catch(() => {})
		// The pointer may have left, or the song changed, in the meantime.
		if (this.window !== window || window.isDestroyed() || tray.isDestroyed()) {
			return
		}
		const at = tray.getBounds()
		const { workArea } = screen.getDisplayMatching(at)
		const x = Math.round(at.x + at.width / 2 - SIZE / 2)
		const right = workArea.x + workArea.width - SIZE - GAP
		window.setPosition(
			Math.max(workArea.x + GAP, Math.min(right, x)),
			at.y + at.height + GAP,
		)
		window.showInactive()
	}

	hide() {
		if (this.timer) {
			clearTimeout(this.timer)
			this.timer = null
		}
		if (this.window && !this.window.isDestroyed()) {
			this.window.destroy()
		}
		this.window = null
	}
}

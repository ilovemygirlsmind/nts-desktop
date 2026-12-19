import { copyFileSync, existsSync, mkdirSync } from "node:fs"
import path from "node:path"
import { app } from "electron"

import { moveOpenAtLogin } from "./login-item"
import { isWindows } from "./windows"

/**
 * NTS Sidekick used to be called NTS Desktop. Electron keeps an app's files in
 * a folder with its name, so the first start under the new name brings over
 * the settings. The old folder stays, as Romeo Van Snick's app uses it too.
 */

const OLD_NAME = "nts-desktop"

// The saved login is encrypted. On Windows its key is in "Local State", and
// moves along. On the Mac the key belongs to the old name: log in once more.
const FILES = isWindows
	? ["preferences.json", "history.json", "credentials.json", "Local State"]
	: ["preferences.json", "history.json"]

/** Has to run before the app is ready, while nothing has read the files yet. */
export function migrate() {
	const to = app.getPath("userData")
	const from = path.join(app.getPath("appData"), OLD_NAME)
	// With another folder given at the start, for tests, leave things alone.
	const usual = path.join(app.getPath("appData"), app.getName())
	if (to !== usual || !existsSync(from)) {
		return
	}
	if (existsSync(path.join(to, "preferences.json"))) {
		return
	}
	try {
		mkdirSync(to, { recursive: true })
		// The preferences go last: they mark the move as done.
		for (const name of [...FILES].reverse()) {
			const file = path.join(from, name)
			if (existsSync(file) && !existsSync(path.join(to, name))) {
				copyFileSync(file, path.join(to, name))
			}
		}
		moveOpenAtLogin()
	} catch (err) {
		// Better to start with fresh settings than not at all.
		console.warn("Could not bring over the old settings:", err)
	}
}

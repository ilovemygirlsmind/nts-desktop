import { app } from "electron"

import { NTSApplication } from "./application"
import { migrate } from "./migrate"
import { isWindows } from "./windows"

let application = null

async function main() {
	const production = __dirname.endsWith(".asar")
	console.log(`Starting NTS Sidekick... (production=${production})`)

	if (isWindows) {
		// Windows starts a second copy where macOS would activate the first.
		if (!app.requestSingleInstanceLock()) {
			app.quit()
			return
		}
		// Notifications are shown under this name: the installer's app id. It's
		// from before the app was called NTS Sidekick, and has to stay: it's how
		// the installer finds the copy to update.
		app.setAppUserModelId("be.romeovansnick.nts")
	}

	migrate()
	await app.whenReady()

	application = new NTSApplication(production)
	await application.init()
}

main()

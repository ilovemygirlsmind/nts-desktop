import { app } from "electron"

import { NTSApplication } from "./application"
import { isWindows } from "./windows"

let application = null

async function main() {
	const production = __dirname.endsWith(".asar")
	console.log(`Starting NTS Desktop... (production=${production})`)

	if (isWindows) {
		// Windows starts a second copy where macOS would activate the first.
		if (!app.requestSingleInstanceLock()) {
			app.quit()
			return
		}
		// Notifications are shown under this name: the installer's app id.
		app.setAppUserModelId("be.romeovansnick.nts")
	}

	await app.whenReady()

	application = new NTSApplication(production)
	await application.init()
}

main()

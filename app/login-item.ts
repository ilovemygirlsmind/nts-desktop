import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { app } from "electron"

import { HIDDEN_FLAG, isWindows } from "./windows"

/**
 * Opening NTS Sidekick at login.
 *
 * macOS's own login items (which Electron's setLoginItemSettings uses) only
 * accept signed apps, and quietly refuse others. So when that fails, fall back
 * to a launch agent: a small file in ~/Library/LaunchAgents that opens the app
 * at login. macOS lists both under System Settings ▸ General ▸ Login Items.
 */

const label = "io.github.ilovemygirlsmind.nts-sidekick.open-at-login"
const oldLabel = "be.romeovansnick.nts.open-at-login"
const agent = agentPath(label)

function agentPath(name: string): string {
	return path.join(os.homedir(), "Library", "LaunchAgents", `${name}.plist`)
}

/** The .app bundle this copy of NTS Sidekick runs from. */
function bundlePath(): string {
	const exe = app.getPath("exe")
	const idx = exe.indexOf(".app/")
	return idx === -1 ? exe : exe.slice(0, idx + 4)
}

export function isOpenAtLogin(): boolean {
	if (isWindows) {
		return app.getLoginItemSettings({ args: [HIDDEN_FLAG] }).openAtLogin
	}
	return app.getLoginItemSettings().openAtLogin || existsSync(agent)
}

/**
 * Turns opening at login on or off. Says how it went: "enabled", or
 * "requires-approval" when macOS wants the user's OK in System Settings first.
 */
export function setOpenAtLogin(
	on: boolean,
): "enabled" | "requires-approval" | "off" {
	if (isWindows) {
		// Windows has no approval step, and doesn't mind unsigned apps.
		app.setLoginItemSettings({ openAtLogin: on, args: [HIDDEN_FLAG] })
		return on ? "enabled" : "off"
	}
	if (!on) {
		app.setLoginItemSettings({ openAtLogin: false })
		rmSync(agent, { force: true })
		return "off"
	}

	app.setLoginItemSettings({ openAtLogin: true })
	const { status } = app.getLoginItemSettings()
	if (status === "enabled" || status === "requires-approval") {
		return status
	}

	mkdirSync(path.dirname(agent), { recursive: true })
	writeFileSync(
		agent,
		`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key>
	<string>${label}</string>
	<key>ProgramArguments</key>
	<array>
		<string>/usr/bin/open</string>
		<string>-a</string>
		<string>${escapeXml(bundlePath())}</string>
	</array>
	<key>RunAtLoad</key>
	<true/>
</dict>
</plist>
`,
	)
	return "enabled"
}

/** Keeps opening at login on for the app's new name, if it was for the old. */
export function moveOpenAtLogin() {
	if (isWindows) {
		// The update went into the same folder, with a new name for the app.
		const old = path.join(path.dirname(app.getPath("exe")), "NTS Desktop.exe")
		const args = [HIDDEN_FLAG]
		if (app.getLoginItemSettings({ path: old, args }).openAtLogin) {
			app.setLoginItemSettings({ openAtLogin: true, args })
		}
		return
	}
	if (existsSync(agentPath(oldLabel))) {
		setOpenAtLogin(true)
		rmSync(agentPath(oldLabel), { force: true })
	}
}

function escapeXml(text: string): string {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

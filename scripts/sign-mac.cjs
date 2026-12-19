/**
 * Runs after electron-builder has put the Mac app together. Without an Apple
 * Developer certificate the app goes out unsigned, and Macs with Apple Silicon
 * then call a downloaded copy damaged. An ad-hoc signature is free and needs no
 * certificate: macOS still warns the first time, but the app can be opened.
 */
const { execFileSync } = require("node:child_process")
const path = require("node:path")

const UNIVERSAL = 4

module.exports = async function (context) {
	// Universal apps are made from an Intel and an Apple Silicon one: only the
	// finished app needs signing.
	if (context.electronPlatformName !== "darwin" || context.arch !== UNIVERSAL) {
		return
	}
	const name = `${context.packager.appInfo.productFilename}.app`
	const app = path.join(context.appOutDir, name)
	execFileSync("codesign", ["--force", "--deep", "--sign", "-", app])
	execFileSync("codesign", ["--verify", "--deep", "--strict", app])
}

/**
 * Prints the notes for a GitHub release: the version's part of CHANGELOG.md,
 * and how to install it. Fails if the version or its changelog isn't there.
 *
 *   node scripts/release-notes.mjs v0.5.0
 */
import { readFileSync } from "node:fs"

const version = process.argv[2]?.replace(/^v/, "")
const { version: current } = JSON.parse(readFileSync("package.json", "utf-8"))
if (version !== current) {
	console.error(`The tag says ${version}, but package.json says ${current}`)
	process.exit(1)
}

const changes = readFileSync("CHANGELOG.md", "utf-8")
	.split(/^# (?=\[)/m)
	.find((part) => part.startsWith(`[${version}]`))
	?.replace(/^.*\n/, "")
	.trim()
if (!changes) {
	console.error(`CHANGELOG.md has nothing about ${version}`)
	process.exit(1)
}

console.log(`*NTS Sidekick is a fork of [NTS Desktop](https://github.com/romeovs/nts-desktop), designed and built by [Romeo Van Snick](https://github.com/romeovs), after an idea from [nts-desktop-app](https://github.com/tedigc/nts-desktop-app) by [tedigc](https://github.com/tedigc).*

${changes}

## Installing

**Windows:** already have it? It updates itself, or pick **Check for Updates** from the NTS icon's menu. Otherwise download and run \`NTS-Sidekick-Setup-${version}.exe\`. The app isn't signed, so Windows may warn about it: choose **More info > Run anyway**.

**Mac:** download \`NTS-Sidekick-${version}.dmg\`, open it and drag the app to Applications, replacing the old one. The app isn't signed by an Apple developer, so the first time macOS stops it: choose **Open Anyway** under Privacy & Security in System Settings. The app tells you when there's a new version to download.`)

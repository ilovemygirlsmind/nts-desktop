/**
 * Builds NTS Sidekick on Windows, where there is no make. The same steps as the
 * Makefile's "build" and "app".
 *
 *   node scripts/build-windows.mjs            build dist/ and the installer
 *   node scripts/build-windows.mjs --no-app   build dist/ only
 */
import { execFileSync } from "node:child_process"
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { path7za } from "7zip-bin"
import { build as buildApp } from "electron-builder"
import * as esbuild from "esbuild"
import * as vite from "vite"

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."))

// See the Makefile: without a config the live tracklist is disabled.
function firebaseConfig() {
	if (process.env.FIREBASE_CONFIG) {
		return process.env.FIREBASE_CONFIG
	}
	if (existsSync("firebase.config.json")) {
		return readFileSync("firebase.config.json", "utf-8")
	}
	console.warn("No firebase.config.json: building without live tracklists")
	return "null"
}

// Empty the folder rather than replace it: in Dropbox, the mark that keeps it
// from syncing is on the folder itself.
mkdirSync("dist", { recursive: true })
for (const name of readdirSync("dist")) {
	rmSync(path.join("dist", name), { recursive: true, force: true })
}

await esbuild.build({
	entryPoints: ["app/main.ts"],
	outfile: "dist/index.cjs",
	bundle: true,
	format: "cjs",
	platform: "node",
	external: ["electron"],
	loader: { ".png": "file" },
	define: { FIREBASE_CONFIG: JSON.stringify(JSON.parse(firebaseConfig())) },
})
copyFileSync("app/preload.js", "dist/preload.js")
await vite.build()

// Everything is bundled, so the packaged app has no dependencies.
const { dependencies, devDependencies, scripts, ...pkg } = JSON.parse(
	readFileSync("package.json", "utf-8"),
)
writeFileSync("dist/package.json", JSON.stringify(pkg, null, 2))

/**
 * electron-builder's tools come with two symbolic links for macOS, which
 * Windows only lets administrators make, so unpacking them fails. Unpack the
 * archive it downloaded without the macOS part. Returns whether that helped.
 */
function unpackTools() {
	const cache = path.join(
		process.env.LOCALAPPDATA ?? "",
		"electron-builder/Cache/winCodeSign",
	)
	const target = path.join(cache, "winCodeSign-2.6.0")
	if (existsSync(target) || !existsSync(cache)) {
		return false
	}
	const archive = readdirSync(cache).find((name) => name.endsWith(".7z"))
	if (!archive) {
		return false
	}
	execFileSync(path7za, [
		"x",
		"-y",
		"-x!darwin",
		path.join(cache, archive),
		`-o${target}`,
	])
	return true
}

if (!process.argv.includes("--no-app")) {
	const app = () => buildApp({ win: [], publish: "never" })
	try {
		await app()
	} catch (err) {
		if (!unpackTools()) {
			throw err
		}
		console.log("Unpacked the tools without their macOS part, trying again")
		await app()
	}
}

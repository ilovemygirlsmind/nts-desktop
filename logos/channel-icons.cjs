// Draws the menu bar's channel buttons, logos/channel-{1,2}[-playing|-solid].png,
// and the NTS logo with a channel badge, logos/menu-badge-{1,2}.png, shown while a
// channel plays and the buttons are hidden.
// Run with: ./node_modules/.bin/electron logos/channel-icons.cjs
//
// Images are drawn at 2x (retina). The stopped icons are black on transparent
// and used as macOS template images, so they adapt to light and dark menu
// bars. The playing icons are red with a white digit. The solid ones show what's
// playing without colour: black with the digit cut out, also template images.

const fs = require("node:fs")
const path = require("node:path")
const { app, BrowserWindow } = require("electron")

const SIZE = 19 // points; the image is drawn at twice this
const RED = "#e8231c"

const logo = fs.readFileSync(path.join(__dirname, "menu.png")).toString("base64")

const font = fs
	.readFileSync(path.join(__dirname, "../font/UniversCondensed.bold.woff2"))
	.toString("base64")

const page = `<html><head><style>
@font-face { font-family: "Univers"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: bold; }
</style></head><body><canvas id="c"></canvas><script>
async function draw(digit, look) {
  const playing = look === "playing", solid = look === "solid"
  await document.fonts.load('bold 30px "Univers"')
  const px = ${SIZE} * 2
  const c = document.getElementById("c"); c.width = px; c.height = px
  const ctx = c.getContext("2d"); ctx.clearRect(0, 0, px, px)
  const r = px / 2 - 1.5
  ctx.beginPath(); ctx.arc(px / 2, px / 2, r, 0, Math.PI * 2)
  if (playing) {
    ctx.fillStyle = "${RED}"; ctx.fill()
  } else if (solid) {
    ctx.fillStyle = "black"; ctx.fill()
  } else {
    ctx.lineWidth = 2.6; ctx.strokeStyle = "black"; ctx.stroke()
  }
  // Optical centring: draw the digit on its own, measure its actual ink, then
  // place it by whole pixels. Vertically, the ink box is centred with any odd
  // pixel going up (optical centre sits slightly above the true centre), so 1
  // and 2 share the same top and bottom. Horizontally, centre the ink's
  // visual weight rather than its outline, so the 1's thin flag doesn't pull it
  // left.
  const g = document.createElement("canvas"); g.width = px; g.height = px
  const gx = g.getContext("2d")
  gx.font = 'bold 27px "Univers"'
  gx.textAlign = "center"; gx.textBaseline = "middle"
  gx.fillText(digit, px / 2, px / 2)
  const data = gx.getImageData(0, 0, px, px).data
  let top = px, bottom = -1, mass = 0, moment = 0
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const a = data[(y * px + x) * 4 + 3]
    if (a > 128) { top = Math.min(top, y); bottom = Math.max(bottom, y) }
    mass += a; moment += a * (x + 0.5)
  }
  const height = bottom - top + 1
  const dy = Math.floor((px - height) / 2) - top
  const dx = Math.round(px / 2 - moment / mass)
  ctx.save()
  if (playing) {
    // Tint the measured glyph white.
    gx.globalCompositeOperation = "source-in"; gx.fillStyle = "white"; gx.fillRect(0, 0, px, px)
  }
  if (solid) ctx.globalCompositeOperation = "destination-out"
  ctx.drawImage(g, dx, dy)
  ctx.restore()
  return c.toDataURL("image/png")
}

// The NTS letters (cropped from menu.png the way the app crops them) at 17pt,
// with a solid circle, the digit cut out, under the end of the S. A gap around
// the circle keeps it apart from the letters. Black on transparent, so it is a
// template image like the plain logo.
async function badge(digit) {
  await document.fonts.load('bold 30px "Univers"')
  const img = new Image(); img.src = "data:image/png;base64,${logo}"; await img.decode()
  const crop = { x: 34, y: 47, w: 236, h: 204 }
  const H = 22 * 2, lh = 17 * 2, lw = Math.round(lh * crop.w / crop.h)
  const d = 12 * 2, gap = 2.5, over = 6
  const W = lw + d - over
  const c = document.getElementById("c"); c.width = W; c.height = H
  const ctx = c.getContext("2d"); ctx.clearRect(0, 0, W, H)
  const top = (H - lh) / 2
  ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, top, lw, lh)
  // Its bottom lines up with the bottom of the letters.
  const cx = W - d / 2, cy = top + lh - d / 2
  // Clear a ring around the circle, then draw it.
  ctx.globalCompositeOperation = "destination-out"
  ctx.beginPath(); ctx.arc(cx, cy, d / 2 + gap, 0, Math.PI * 2); ctx.fill()
  ctx.globalCompositeOperation = "source-over"
  ctx.fillStyle = "black"
  ctx.beginPath(); ctx.arc(cx, cy, d / 2, 0, Math.PI * 2); ctx.fill()
  // Cut the digit out, centred on its measured ink like the buttons.
  const g = document.createElement("canvas"); g.width = d; g.height = d
  const gx = g.getContext("2d")
  gx.font = 'bold 17px "Univers"'; gx.textAlign = "center"; gx.textBaseline = "middle"
  gx.fillText(digit, d / 2, d / 2)
  const data = gx.getImageData(0, 0, d, d).data
  let t = d, b = -1, mass = 0, moment = 0
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const a = data[(y * d + x) * 4 + 3]
    if (a > 128) { t = Math.min(t, y); b = Math.max(b, y) }
    mass += a; moment += a * (x + 0.5)
  }
  const dy = Math.floor((d - (b - t + 1)) / 2) - t
  const dx = Math.round(d / 2 - moment / mass)
  ctx.globalCompositeOperation = "destination-out"
  ctx.drawImage(g, Math.round(cx - d / 2) + dx, Math.round(cy - d / 2) + dy)
  ctx.globalCompositeOperation = "source-over"
  return c.toDataURL("image/png")
}
</script></body></html>`

app.whenReady().then(async () => {
	const win = new BrowserWindow({ show: false })
	await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(page)}`)
	for (const digit of ["1", "2"]) {
		for (const look of ["stopped", "playing", "solid"]) {
			const url = await win.webContents.executeJavaScript(
				`draw("${digit}", "${look}")`,
			)
			const file = path.join(
				__dirname,
				`channel-${digit}${look === "stopped" ? "" : `-${look}`}.png`,
			)
			fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"))
			console.log("wrote", path.relative(process.cwd(), file))
		}
	}
	for (const digit of ["1", "2"]) {
		const url = await win.webContents.executeJavaScript(`badge("${digit}")`)
		const file = path.join(__dirname, `menu-badge-${digit}.png`)
		fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"))
		console.log("wrote", path.relative(process.cwd(), file))
	}
	app.quit()
})

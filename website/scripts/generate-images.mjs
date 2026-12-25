// Laver public/apple-touch-icon.png og public/og.png. Kør: npm run images
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { initWasm, Resvg } from '@resvg/resvg-wasm'

const root = resolve(import.meta.dirname, '..')
const read = (file) => readFileSync(resolve(root, file))

// Skjoldets form hentes fra faviconet, så den kun skal rettes ét sted.
const mark = /<path id="mark"[^>]*\sd="([^"]+)"/.exec(read('public/favicon.svg').toString())?.[1]
if (!mark) throw new Error('public/favicon.svg mangler <path id="mark">')

await initWasm(read('node_modules/@resvg/resvg-wasm/index_bg.wasm'))
const fontBuffers = [400, 600].map((weight) =>
  read(`node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff2`)
)

function save(file, width, height, svg) {
  const image = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { fontBuffers, defaultFontFamily: 'Inter' }
  }).render()
  if (image.width !== width || image.height !== height) {
    throw new Error(`${file} blev ${image.width}x${image.height}, ikke ${width}x${height}`)
  }
  writeFileSync(resolve(root, file), image.asPng())
  console.log(`${file} (${width}x${height})`)
}

const shield = (x, y, size) =>
  `<path transform="translate(${x} ${y}) scale(${size / 16})" fill="#58c4ff" fill-rule="evenodd" d="${mark}"/>`

// iOS runder selv hjørnerne, så billedet skal være helt udfyldt.
save(
  'public/apple-touch-icon.png',
  180,
  180,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
    <defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#1b2639"/><stop offset="1" stop-color="#090d15"/></linearGradient></defs>
    <rect width="180" height="180" fill="url(#g)"/>${shield(25, 25, 130)}
  </svg>`
)

const line = (x, y, width, color = '#3a465c') =>
  `<rect x="${x}" y="${y}" width="${width}" height="12" rx="6" fill="${color}"/>`

save(
  'public/og.png',
  1200,
  630,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" font-family="Inter">
    <defs>
      <radialGradient id="glow" cx=".82" cy=".5" r=".6"><stop stop-color="#3896ff" stop-opacity=".34"/><stop offset="1" stop-color="#3896ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="title"><stop stop-color="#d9f1ff"/><stop offset=".5" stop-color="#8ad7ff"/><stop offset="1" stop-color="#58b4ff"/></linearGradient>
      <linearGradient id="cover" x2="1" y2="1"><stop stop-color="#3d4f6b"/><stop offset="1" stop-color="#2a384e"/></linearGradient>
    </defs>
    <rect width="1200" height="630" fill="#080b11"/>
    <rect width="1200" height="630" fill="url(#glow)"/>
    ${shield(68, 66, 60)}
    <text x="140" y="107" font-size="32" font-weight="600" letter-spacing="-.8" fill="#f2f6fc">ScreenShield</text>
    <g font-size="67" font-weight="600" letter-spacing="-3">
      <text x="72" y="300" fill="#f2f6fc">Share your screen.</text>
      <text x="72" y="380" fill="url(#title)">Hide what is private.</text>
    </g>
    <text x="74" y="560" font-size="27" fill="#a6b2c5">Privacy shields for macOS and Windows</text>
    <g transform="translate(790 150)">
      <rect width="340" height="330" rx="20" fill="#151b27" stroke="#ffffff" stroke-opacity=".16" stroke-width="2"/>
      <path d="M1 48H339" stroke="#ffffff" stroke-opacity=".1" stroke-width="2"/>
      <circle cx="28" cy="25" r="7" fill="#ff5f57"/><circle cx="52" cy="25" r="7" fill="#febc2e"/><circle cx="76" cy="25" r="7" fill="#28c840"/>
      ${line(28, 78, 180)}${line(28, 106, 250)}
      <rect x="28" y="142" width="284" height="112" rx="12" fill="url(#cover)" stroke="#58c4ff" stroke-width="2"/>
      ${shield(142, 170, 56)}
      ${line(28, 276, 220)}${line(28, 302, 130)}
    </g>
  </svg>`
)

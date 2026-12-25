// Tegner placeholder-ikonerne uden eksterne værktøjer. Kør: npm run icons
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { crc32, deflateSync } from 'node:zlib'

const root = resolve(import.meta.dirname, '..')

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}

function encodePng(size, rgba) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([8, 6, 0, 0, 0], 8)
  const rows = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    rgba.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ])
}

/** Afstand til kanten af et afrundet rektangel, negativ indeni. Mål i andele af ikonet. */
function distance(px, py, { x, y, w, h, r }) {
  const qx = Math.abs(px - (x + w / 2)) - w / 2 + r
  const qy = Math.abs(py - (y + h / 2)) - h / 2 + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

function render(size, shapes) {
  const out = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let [r, g, b, a] = [0, 0, 0, 0]
      for (const shape of shapes) {
        let d = distance((x + 0.5) / size, (y + 0.5) / size, shape)
        if (shape.stroke) d = Math.abs(d + shape.stroke / 2) - shape.stroke / 2
        const cover = Math.min(Math.max(0.5 - d * size, 0), 1)
        if (cover === 0) continue
        const next = cover + a * (1 - cover)
        const mix = (over, under) => (over * cover + under * a * (1 - cover)) / next
        r = mix(shape.color[0], r)
        g = mix(shape.color[1], g)
        b = mix(shape.color[2], b)
        a = next
      }
      out.set([r, g, b, a * 255].map(Math.round), (y * size + x) * 4)
    }
  }
  return encodePng(size, out)
}

const INK = [11, 75, 86]
const FROST = [230, 236, 238]
const SIGNAL = [255, 178, 36]
const BLACK = [0, 0, 0]

// En skærm med et dækkende skjold hen over hjørnet.
const appIcon = [
  { x: 0.1, y: 0.1, w: 0.8, h: 0.8, r: 0.18, color: INK },
  { x: 0.23, y: 0.28, w: 0.46, h: 0.36, r: 0.04, stroke: 0.045, color: FROST },
  { x: 0.44, y: 0.44, w: 0.34, h: 0.28, r: 0.03, color: SIGNAL }
]
const trayColor = [
  { x: 0, y: 0, w: 1, h: 1, r: 0.2, color: INK },
  { x: 0.13, y: 0.19, w: 0.6, h: 0.5, r: 0.06, stroke: 0.1, color: FROST },
  { x: 0.42, y: 0.42, w: 0.45, h: 0.4, r: 0.05, color: SIGNAL }
]
// macOS farver selv template-ikoner efter menulinjen: kun sort og alfa.
const trayTemplate = [
  { x: 0.06, y: 0.14, w: 0.72, h: 0.58, r: 0.1, stroke: 0.09, color: BLACK },
  { x: 0.44, y: 0.44, w: 0.5, h: 0.42, r: 0.06, color: BLACK }
]

const files = [
  ['build/icon.png', 1024, appIcon],
  ['resources/tray.png', 16, trayColor],
  ['resources/tray@2x.png', 32, trayColor],
  ['resources/trayTemplate.png', 18, trayTemplate],
  ['resources/trayTemplate@2x.png', 36, trayTemplate]
]
for (const [file, size, shapes] of files) {
  const target = resolve(root, file)
  mkdirSync(resolve(target, '..'), { recursive: true })
  writeFileSync(target, render(size, shapes))
  console.log(`${file} (${size}x${size})`)
}

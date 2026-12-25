// Laver alle ikoner ud fra build/icon.svg og kontrollerer dem bagefter.
//   npm run icons            tegner og kontrollerer
//   npm run icons:check      kontrollerer kun filerne, der ligger på disken
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { inflateSync } from 'node:zlib'

const root = resolve(import.meta.dirname, '..')
const path = (file) => resolve(root, file)

const ICO_SIZES = [16, 32, 48, 64, 128, 256]
/** Mellemblå kan ses på både lys og mørk proceslinje. Logoets lyse blå forsvinder på en lys. */
const TRAY_BLUE = '#1e8fe6'

async function generate() {
  // Hentes først her, så kontrollen kan køre helt uden pakken.
  const { initWasm, Resvg } = await import('@resvg/resvg-wasm')
  await initWasm(readFileSync(path('node_modules/@resvg/resvg-wasm/index_bg.wasm')))
  const render = (svg, size) =>
    Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng())

  const master = readFileSync(path('build/icon.svg'), 'utf8')
  const mark = /<path id="mark"[^>]*\sd="([^"]+)"/.exec(master)?.[1]
  if (!mark) throw new Error('build/icon.svg mangler <path id="mark">')

  const small = (inner) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${inner}</svg>`
  const shield = (color) => `<path fill="${color}" fill-rule="evenodd" d="${mark}"/>`
  // Hvid bag striberne. Kanten ligger inde under skjoldet og kan ikke ses udenom.
  const tray = small(`<path fill="#fff" d="M5 4.5H11V11.5H5Z"/>${shield(TRAY_BLUE)}`)
  const template = small(shield('#000'))

  // Windows-ikoner går helt ud til kanten. De små bruger 16-gitteret direkte og er derfor skarpe.
  const smallTile = small(`<rect width="16" height="16" rx="3.5" fill="#121a28"/>${shield('#58c4ff')}`)
  const largeTile = master.replace('viewBox="0 0 1024 1024"', 'viewBox="100 100 824 824"')
  if (largeTile === master) throw new Error('build/icon.svg skal have viewBox="0 0 1024 1024"')

  writeFileSync(path('build/icon.png'), render(master, 1024))
  writeFileSync(
    path('build/icon.ico'),
    encodeIco(ICO_SIZES.map((size) => ({ size, png: render(size <= 48 ? smallTile : largeTile, size) })))
  )
  writeFileSync(path('resources/tray.png'), render(tray, 16))
  writeFileSync(path('resources/tray@2x.png'), render(tray, 32))
  writeFileSync(path('resources/trayTemplate.png'), render(template, 16))
  writeFileSync(path('resources/trayTemplate@2x.png'), render(template, 32))
}

/** Læser en 8-bit RGBA-PNG uden interlacing. Andre formater afvises. */
function decodePng(png) {
  if (png.toString('latin1', 1, 4) !== 'PNG') throw new Error('ikke en PNG-fil')
  const width = png.readUInt32BE(16)
  const height = png.readUInt32BE(20)
  if (png[24] !== 8 || png[25] !== 6 || png[28] !== 0) throw new Error('ikke 8-bit RGBA')
  const data = []
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') {
      data.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)))
    }
  }
  const raw = inflateSync(Buffer.concat(data))
  const stride = width * 4
  const rgba = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x
      const left = x >= 4 ? rgba[at - 4] : 0
      const up = y > 0 ? rgba[at - stride] : 0
      const corner = x >= 4 && y > 0 ? rgba[at - stride - 4] : 0
      let guess = [0, left, up, (left + up) >> 1][filter]
      if (filter === 4) {
        const p = left + up - corner
        const [a, b, c] = [left, up, corner].map((value) => Math.abs(p - value))
        guess = a <= b && a <= c ? left : b <= c ? up : corner
      }
      rgba[at] = raw[y * (stride + 1) + 1 + x] + guess
    }
  }
  return { width, height, rgba }
}

/** 32-bit BMP til de små størrelser, som ældre dele af Windows kræver, og PNG til 256 px. */
function encodeIco(images) {
  const bodies = images.map(({ size, png }) => {
    if (size >= 256) return png
    const { rgba } = decodePng(png)
    const maskStride = Math.ceil(size / 32) * 4
    // Farver plus en tom AND-maske. Alfakanalen styrer gennemsigtigheden.
    const body = Buffer.alloc(40 + size * size * 4 + maskStride * size)
    body.writeUInt32LE(40, 0)
    body.writeInt32LE(size, 4)
    body.writeInt32LE(size * 2, 8)
    body.writeUInt16LE(1, 12)
    body.writeUInt16LE(32, 14)
    body.writeUInt32LE(body.length - 40, 20)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const from = (y * size + x) * 4
        const to = 40 + ((size - 1 - y) * size + x) * 4
        body.set([rgba[from + 2], rgba[from + 1], rgba[from], rgba[from + 3]], to)
      }
    }
    return body
  })
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size }, i) => {
    const at = 6 + i * 16
    header[at] = header[at + 1] = size % 256
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(bodies[i].length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += bodies[i].length
  })
  return Buffer.concat([header, ...bodies])
}

function decodeIco(ico) {
  if (ico.readUInt32LE(0) !== 0x10000) throw new Error('ikke en ICO-fil')
  return Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const at = 6 + i * 16
    const size = ico[at] || 256
    const start = ico.readUInt32LE(at + 12)
    const body = ico.subarray(start, start + ico.readUInt32LE(at + 8))
    if (body[0] === 0x89) return { size, ...decodePng(body) }
    const rgba = Buffer.alloc(size * size * 4)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const from = 40 + ((size - 1 - y) * size + x) * 4
        rgba.set([body[from + 2], body[from + 1], body[from], body[from + 3]], (y * size + x) * 4)
      }
    }
    return { size, width: body.readInt32LE(4), height: body.readInt32LE(8) / 2, rgba }
  })
}

function verify() {
  const errors = []
  const inspect = (name, image, size, { template = false } = {}) => {
    const { width, height, rgba } = image
    const check = (ok, message) => ok || errors.push(`${name}: ${message}`)
    const alpha = (x, y) => rgba[(Math.floor(y) * width + Math.floor(x)) * 4 + 3]
    check(width === size && height === size, `er ${width}x${height}, skal være ${size}x${size}`)
    const last = width - 1
    const corners = [alpha(0, 0), alpha(last, 0), alpha(0, last), alpha(last, last)]
    check(corners.every((a) => a < 128), 'hjørnerne er ikke gennemsigtige')
    let solid = 0
    let colored = 0
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i + 3] === 255) solid++
      if (rgba[i + 3] > 0 && (rgba[i] || rgba[i + 1] || rgba[i + 2])) colored++
    }
    check(solid > width * height * 0.3, 'motivet er tomt eller for svagt')
    if (template) {
      check(colored === 0, `${colored} pixels er ikke rent sorte`)
      check(alpha(width / 2, (height * 6) / 16) === 0, 'striben er ikke gennemsigtig')
    }
    console.log(`${name}: ${width}x${height}, gennemsigtige hjørner${template ? ', kun sort' : ''}`)
  }
  const files = [
    ['build/icon.png', 1024],
    ['resources/tray.png', 16],
    ['resources/tray@2x.png', 32],
    ['resources/trayTemplate.png', 16, { template: true }],
    ['resources/trayTemplate@2x.png', 32, { template: true }]
  ]
  for (const [file, size, options] of files) {
    try {
      inspect(file, decodePng(readFileSync(path(file))), size, options)
    } catch (error) {
      errors.push(`${file}: ${error.message}`)
    }
  }
  try {
    const images = decodeIco(readFileSync(path('build/icon.ico')))
    const sizes = images.map(({ size }) => size).join()
    if (sizes !== ICO_SIZES.join()) errors.push(`build/icon.ico har størrelserne ${sizes}`)
    for (const image of images) inspect(`build/icon.ico (${image.size})`, image, image.size)
  } catch (error) {
    errors.push(`build/icon.ico: ${error.message}`)
  }
  if (errors.length > 0) {
    console.error(errors.map((e) => `FEJL: ${e}`).join('\n'))
    process.exit(1)
  }
  console.log('Ikon-kontrol bestået')
}

if (!process.argv.includes('--check')) await generate()
verify()

#!/usr/bin/env node
/** Generates the committed documentation images with proofkit itself. */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { composePair, composeStill } from '../index.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assets = path.join(root, 'docs', 'assets')
const content = { width: 1440, height: 900 }

const font = '-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Arial, sans-serif'
const mono = 'ui-monospace, SF Mono, Menlo, Consolas, monospace'

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function text(x, y, value, { size = 24, weight = 400, fill = '#292929', opacity = 1, family = font, anchor } = {}) {
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" fill-opacity="${opacity}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(value)}</text>`
}

function rect(x, y, width, height, radius, fill, extra = '') {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" ${extra}/>`
}

function line(x1, y1, x2, y2, stroke = '#000', opacity = 0.08, width = 1) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}"/>`
}

function iconCheck(cx, cy, color = '#fff') {
  return `<path d="M ${cx - 5} ${cy + 0.5} L ${cx - 1.5} ${cy + 4} L ${cx + 6} ${cy - 4}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
}

function sidebar() {
  const rows = [
    ['Overview', true],
    ['Scenarios', false],
    ['Media', false],
    ['Manifests', false],
    ['Fixtures', false],
  ]
  return [
    rect(0, 0, 280, 900, 0, '#e9e7e1'),
    line(280, 0, 280, 900, '#000', 0.1),
    text(32, 91, 'Proofdesk', { size: 25, weight: 700, fill: '#24231f' }),
    text(32, 119, 'Capture workspace', { size: 17, fill: '#6d6a63' }),
    ...rows.flatMap(([label, active], index) => {
      const y = 164 + index * 54
      return [
        active ? rect(16, y - 28, 248, 44, 12, '#dedbd3') : '',
        text(58, y, label, { size: 19, weight: active ? 650 : 450, fill: active ? '#292824' : '#66635d' }),
        `<circle cx="34" cy="${y - 7}" r="6" fill="${active ? '#ba6849' : '#aaa69d'}"/>`,
      ]
    }),
    rect(16, 766, 248, 102, 18, '#dfdcd4'),
    text(34, 807, 'Deterministic run', { size: 17, weight: 650, fill: '#4b4842' }),
    text(34, 834, 'light · 1440 × 900 · 60 fps', { size: 15, fill: '#77736b', family: mono }),
  ].join('')
}

function cards() {
  const cards = [
    ['#c97457', '#e6b39d'],
    ['#5d7e8c', '#a9c3c9'],
    ['#8e7d9c', '#c8bad0'],
    ['#c49a48', '#e5cf91'],
  ]
  return cards.flatMap(([base, tint], index) => {
    const x = 328 + (index % 2) * 298
    const y = 238 + Math.floor(index / 2) * 218
    return [
      rect(x, y, 270, 184, 22, '#f8f7f3', 'stroke="#000" stroke-opacity="0.06"'),
      rect(x + 16, y + 16, 238, 108, 15, tint),
      `<circle cx="${x + 66}" cy="${y + 66}" r="34" fill="${base}" fill-opacity="0.9"/>`,
      `<path d="M ${x + 116} ${y + 105} C ${x + 147} ${y + 61} ${x + 172} ${y + 93} ${x + 203} ${y + 48} L ${x + 238} ${y + 124} L ${x + 16} ${y + 124} Z" fill="${base}" fill-opacity="0.42"/>`,
      text(x + 20, y + 152, `Scenario ${index + 1}`, { size: 17, weight: 650, fill: '#3c3934' }),
    ]
  })
}

function statusRows() {
  const rows = [
    ['composeStill', 'passed', '#2f8f57'],
    ['composePair', 'passed', '#2f8f57'],
    ['encodeFramedVideo', 'passed', '#2f8f57'],
    ['assertScenarioContext', 'ready', '#a66b22'],
  ]
  return rows.flatMap(([name, state, color], index) => {
    const y = 716 + index * 38
    return [
      `<circle cx="347" cy="${y - 6}" r="8" fill="${color}"/>`,
      state === 'passed' ? iconCheck(347, y - 6) : '',
      text(368, y, name, { size: 17, fill: '#4d4a44', family: mono }),
      text(620, y, state, { size: 15, weight: 650, fill: color }),
    ]
  })
}

function commandPalette(open) {
  if (!open) return ''
  const items = [
    ['Capture light still', 'Cmd Shift L', true],
    ['Capture dark still', 'Cmd Shift D', false],
    ['Record command flow', 'Cmd Shift R', false],
    ['Write manifest', 'Cmd Shift M', false],
  ]
  return [
    rect(300, 0, 1140, 900, 0, '#17191f', 'fill-opacity="0.18"'),
    rect(431, 164, 578, 342, 24, '#fbfaf7', 'stroke="#000" stroke-opacity="0.12"'),
    rect(455, 190, 530, 54, 15, '#efede7'),
    text(479, 224, 'capture proof', { size: 21, fill: '#5f5b55', family: mono }),
    ...items.flatMap(([label, shortcut, active], index) => {
      const y = 266 + index * 54
      return [
        active ? rect(455, y - 25, 530, 46, 12, '#e5d7ce') : '',
        text(481, y + 6, label, { size: 18, weight: active ? 650 : 450, fill: '#34322e' }),
        text(961, y + 6, shortcut, { size: 15, fill: '#7d7971', anchor: 'end' }),
      ]
    }),
  ].join('')
}

function windowSvg({ palette = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
    <rect width="1440" height="900" fill="#f4f2ed"/>
    ${sidebar()}
    <rect x="280" y="0" width="1160" height="62" fill="#f4f2ed"/>
    ${line(280, 62, 1440, 62, '#000', 0.09)}
    ${text(330, 39, 'Release proof', { size: 22, weight: 700, fill: '#292824' })}
    ${rect(1226, 18, 172, 32, 16, '#e6e3db')}
    ${text(1312, 40, '4 artifacts', { size: 15, weight: 650, fill: '#6e695f', anchor: 'middle' })}
    ${text(328, 114, 'Deterministic media pipeline', { size: 38, weight: 750, fill: '#272522' })}
    ${text(328, 151, 'One compositor for stills, pairs, clips, crops, chrome, and manifests.', { size: 21, fill: '#6f6b64' })}
    ${rect(328, 184, 150, 34, 17, '#bd6f51')}
    ${text(403, 207, 'CAPTURED', { size: 13, weight: 800, fill: '#fff', anchor: 'middle' })}
    ${cards()}
    ${statusRows()}
    ${commandPalette(palette)}
  </svg>`
}

async function syntheticWindow(options) {
  return sharp(Buffer.from(windowSvg(options))).png().toBuffer()
}

async function writeDemoStill(input, output, options = {}) {
  const result = await composeStill(input, {
    content,
    theme: 'light',
    ...options,
  })
  await fs.writeFile(path.join(assets, output), result.image)
  return result
}

async function main() {
  await fs.mkdir(assets, { recursive: true })
  const before = await syntheticWindow()
  const after = await syntheticWindow({ palette: true })

  await writeDemoStill(after, 'proofkit-demo.png')
  await writeDemoStill(after, 'proofkit-crop.png', {
    crop: { x: 0, y: 0, width: 1000 },
  })

  const smallBefore = await composeStill(before, {
    content,
    canvas: { width: 1120, height: 700 },
    theme: 'light',
  })
  const smallAfter = await composeStill(after, {
    content,
    canvas: { width: 1120, height: 700 },
    theme: 'light',
  })
  await fs.writeFile(path.join(assets, 'proofkit-pair.png'), await composePair(smallBefore.image, smallAfter.image))

  const dark = await composeStill(after, {
    content,
    canvas: { width: 1120, height: 700 },
    theme: 'dark',
  })
  await fs.writeFile(path.join(assets, 'proofkit-dark.png'), dark.image)

  console.log(`generated documentation assets in ${assets}`)
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})

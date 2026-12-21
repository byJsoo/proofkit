import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import proofkit from '../index.cjs'

const {
  DEFAULT_WALLPAPER,
  SCENARIO_CONTEXT_METHODS,
  STILL,
  VIDEO,
  assertScenarioContext,
  composeStill,
  frameLayout,
  normalizeCrop,
  sourceCropBox,
  writeVideoAssets,
} = proofkit

test('crop normalization and frame geometry match the stable desktop canvas', () => {
  const content = { width: 1440, height: 900 }
  const crop = normalizeCrop(undefined, content)
  assert.deepEqual(crop, { x: 0, y: 0, width: 1440, height: 900 })
  const layout = frameLayout(STILL, content, crop)
  assert.equal(STILL.width, 2240)
  assert.equal(STILL.height, 1400)
  assert.equal(layout.width, 1926)
  assert.equal(layout.height, 1204)
  assert.equal(layout.x, 157)
  assert.equal(layout.y, 158)
})

test('zoomed crops keep surrounding window geometry instead of rescaling the crop alone', () => {
  const content = { width: 1440, height: 900 }
  const crop = normalizeCrop({ x: 430, y: 180, width: 650 }, content)
  const layout = frameLayout(STILL, content, crop)
  assert.equal(layout.visible.x, 0)
  assert.equal(layout.visible.y, 0)
  assert.equal(layout.visible.width, STILL.width)
  assert.equal(layout.visible.height, STILL.height)
  assert(Math.abs(layout.rect.width - 4266.831) < 0.01)
  assert(Math.abs(layout.source.x - 377.015) < 0.01)
  assert(Math.abs(layout.source.width - 755.971) < 0.01)
})

test('crops clamp to the window bounds as a rectangle', () => {
  assert.deepEqual(normalizeCrop({ x: 1000, y: 700, width: 800, height: 500 }, { width: 1440, height: 900 }), {
    x: 640,
    y: 400,
    width: 800,
    height: 500,
  })
  assert.deepEqual(sourceCropBox({ width: 1440, height: 900 }, undefined, 2880, 1800), {
    left: 0,
    top: 0,
    width: 2880,
    height: 1800,
  })
})

test('composeStill writes the deterministic still canvas', async () => {
  const input = await sharp({
    create: { width: 1440, height: 900, channels: 4, background: '#336699' },
  }).png().toBuffer()
  const result = await composeStill(input, { content: { width: 1440, height: 900 }, theme: 'light' })
  const metadata = await sharp(result.image).metadata()
  assert.equal(metadata.width, STILL.width)
  assert.equal(metadata.height, STILL.height)
})

test('the public package ships no default wallpaper asset', async () => {
  assert.equal(DEFAULT_WALLPAPER, null)
  const input = await sharp({
    create: { width: 1440, height: 900, channels: 4, background: '#336699' },
  }).png().toBuffer()
  const result = await composeStill(input, { content: { width: 1440, height: 900 }, theme: 'light' })
  const metadata = await sharp(result.image).metadata()
  assert.equal(metadata.width, STILL.width)
  await assert.rejects(
    composeStill(input, {
      content: { width: 1440, height: 900 },
      wallpaper: '/path/to/a/wallpaper/that/does/not/exist.jpg',
    }),
  )
})

test('writeVideoAssets writes matching base and cover layers', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'proofkit-test-'))
  try {
    const assets = await writeVideoAssets(directory, { content: { width: 1440, height: 900 }, theme: 'dark' })
    assert.equal(assets.layout.canvas.width, VIDEO.width)
    assert.equal(assets.layout.canvas.height, VIDEO.height)
    for (const file of [assets.basePath, assets.coverPath]) {
      const metadata = await sharp(file).metadata()
      assert.equal(metadata.width, VIDEO.width)
      assert.equal(metadata.height, VIDEO.height)
    }
  } finally {
    await fs.rm(directory, { recursive: true, force: true })
  }
})

test('scenario context validation requires the shared method surface', () => {
  const context = Object.fromEntries(SCENARIO_CONTEXT_METHODS.map(name => [name, async () => {}]))
  assert.equal(assertScenarioContext(context), context)
  assert.throws(() => assertScenarioContext({ ...context, record: undefined }), /record/)
})

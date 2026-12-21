# Video pipelines

proofkit supports two video integration styles because desktop frameworks expose pixels differently. Both styles end with an inline-compatible H.264/yuv420p MP4 using faststart and no audio.

## Choose the pipeline

| Use | When |
| --- | --- |
| `writeVideoAssets` + `encodeFramedVideo` | The adapter captures encoded frames outside the web process or already writes a frame sequence. Common for Tauri/WKWebView-style adapters. |
| `createRawVideoRecorder` | The adapter can stream raw BGRA bitmaps in-process while the scenario runs. Common for Electron adapters using native image bitmaps. |

In both cases the adapter owns frame pacing, capture failures, action completion, and the decision to duplicate or drop frames. proofkit owns deterministic layout, compositing, and encoding.

## Encoded frame sequences

Use `writeVideoAssets` once per recording. It writes the static wallpaper/shadow base and transparent-inside chrome cover, and returns the layout needed by the encoder.

```js
import path from 'node:path'
import {
  encodeFramedVideo,
  writeVideoAssets,
} from '@byjsoo/proofkit'

const assets = await writeVideoAssets(temporaryDirectory, {
  content: { width: 1440, height: 900 },
  crop,
  theme: 'light',
  wallpaper,
})

// The adapter writes frame-00001.jpg, frame-00002.jpg, ... here.
await encodeFramedVideo({
  input: path.join(framesDirectory, 'frame-%05d.jpg'),
  output: 'command-flow.mp4',
  basePath: assets.basePath,
  coverPath: assets.coverPath,
  layout: assets.layout,
  fps: assets.fps,
  duration: writtenFrames / assets.fps,
})
```

`input` is passed to ffmpeg, so it can be an image sequence pattern or another ffmpeg-compatible input. Frames should already represent the source rectangle described by `assets.layout.source`; the encoder scales them to `layout.width` × `layout.height` and composites them under the cover.

The default video canvas is `1120 × 700` at 30 fps. Pass `canvas` and `fps` to `writeVideoAssets` when an adapter needs a different contract.

## Raw bitmap streaming

`createRawVideoRecorder` accepts BGRA bitmaps at a constant rate. It writes a lossless intermediate while the scenario runs, then composites and encodes the final MP4 in `finish`.

```js
import {
  VIDEO,
  createRawVideoRecorder,
  frameLayout,
} from '@byjsoo/proofkit'

const layout = frameLayout(
  VIDEO,
  { width: 1440, height: 900 },
  crop,
  12,
)

const recorder = createRawVideoRecorder({
  layout,
  directory: temporaryDirectory,
  fps: 60,
})

// Inside the adapter's capture loop. The bitmap must already be cropped
// and resized to layout.visible.width × layout.visible.height.
await recorder.write(bitmap)

await recorder.finish('command-flow.mp4', {
  theme: 'light',
  wallpaper,
  crf: 26,
  preset: 'veryslow',
})
```

The adapter is responsible for converting framework-native images into BGRA, cropping them to `layout.source`, resizing them to `layout.visible`, and writing exactly one frame per output slot. If a fresh capture is unavailable, duplicating the previous frame is usually more truthful than dropping time unevenly; that policy still belongs to the adapter because only it knows whether the app surface is frozen, hidden, reloaded, or occluded.

`bare` changes the intermediate codec path for adapters that intentionally capture without chrome. Final presentation options are passed to `finish`.

## Encoding behavior

- Final output is H.264 video in an MP4 container.
- Pixel format is `yuv420p` for broad inline playback compatibility.
- `+faststart` is enabled for web review.
- Audio is not included.
- `preset` and `crf` can be tuned by the caller.

proofkit resolves ffmpeg in this order: `FFMPEG`, common Homebrew locations, an optional `ffmpeg-static` installation, then `PATH`. Make the chosen binary explicit in adapter manifests when reproducibility matters.

## Capture-policy recommendations

proofkit deliberately does not impose a universal policy for these decisions:

- fixed-rate vsync capture vs best-effort timers
- duplicate-frame insertion
- maximum capture latency
- occlusion or window-focus failure handling
- action timeout and trailing padding
- whether redundant frames are retained or dropped

Record those decisions in the adapter-owned manifest. They affect review trust just as much as the visual compositor does.

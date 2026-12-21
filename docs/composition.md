# Composition and presentation

proofkit's still pipeline starts with a captured window image and the logical size of that window's content. It normalizes the requested crop, scales the window to the proof canvas, composites the visible pixels, then layers deterministic wallpaper, shadow, edge, and traffic-light chrome.

## Compose a still

```js
import { writeFile } from 'node:fs/promises'
import { composeStill } from '@byjsoo/proofkit'

const result = await composeStill(windowPng, {
  content: { width: 1440, height: 900 },
  theme: 'light',
  wallpaper: '/absolute/path/to/wallpaper.jpg',
})

await writeFile('proof.png', result.image)
```

The default canvas is `2240 × 1400`. Pass `canvas: { width, height }` for a different output size. The result also contains the normalized `crop` and computed `layout`, which adapters can reuse for video or manifest metadata.

![A full proofkit still of Pond Explore](assets/proofkit-demo.png)

## Crop geometry

A crop is expressed in logical window coordinates:

```js
const result = await composeStill(windowPng, {
  content: { width: 1440, height: 900 },
  crop: { x: 280, y: 80, width: 840 },
})
```

`normalizeCrop` fills missing dimensions and clamps the rectangle to the content bounds. `frameLayout` then scales the full window so the requested crop fits the canvas' content area. This means focused crops intentionally enlarge the surrounding window geometry instead of cutting out an unrelated floating rectangle.

![A focused crop of the Pond command menu composed by proofkit](assets/proofkit-crop.png)

Use the geometry helpers when an adapter needs to crop native pixels itself:

- `normalizeCrop(crop, content)` returns the clamped logical rectangle.
- `frameLayout(canvas, content, crop, radius)` returns the scaled window rectangle, visible canvas rectangle, source rectangle, and scale.
- `sourceCropBox(content, crop, sourceWidth, sourceHeight)` converts logical coordinates into integer source-pixel extraction boxes.
- `extractCrop` and `extractVisible` perform the corresponding image extraction with `sharp`.

Keep `content` in logical points rather than physical pixels. Retina scale factors belong in the adapter's conversion from logical coordinates to source pixels.

## Before/after pairs

`composePair` places two already composed images side by side and returns a PNG buffer. `pairImages` is the file-based convenience wrapper.

```js
import { writeFile } from 'node:fs/promises'
import { composePair } from '@byjsoo/proofkit'

const pair = await composePair(beforeStill.image, afterStill.image, {
  background: '#111318',
  channels: 4,
})

await writeFile('before-after.png', pair)
```

![A before and after pair of the Pond Library and command menu composed by proofkit](assets/proofkit-pair.png)

For review readability, pair the same window size, crop, theme, wallpaper, and canvas whenever the comparison is meant to isolate an app-state change.

## Wallpaper and chrome

proofkit ships no wallpaper asset. Pass an absolute PNG, JPEG, or WebP path through `wallpaper`; HEIC/HEIF input is converted through macOS `sips`. Omit the option or pass `null` to use the built-in neutral gradient.

The shared chrome options are:

| Option | Effect |
| --- | --- |
| `theme` | `light` or `dark` edge treatment around the window. It does not restyle the captured app. |
| `radius` | Logical window corner radius before scaling. |
| `chrome` | Set `false` for only the wallpaper and captured pixels. |
| `bare` | Skip shadows, edge treatment, and lights. |
| `lights` | Move the traffic-light cluster in logical window coordinates, or pass `null` to omit it. |
| `lightColors` | Replace the traffic-light fill/rim colors. |
| `wallpaperBlur` | Blur applied to the wallpaper while it is resized to the canvas. |
| `shadow` | Tune near/far shadow offset, blur, and opacity. |
| `edgeOpacity` | Tune the light-theme outer edge opacity. |

![Pond Library in dark mode with proofkit dark edge treatment](assets/proofkit-dark.png)

The dark-theme example above shows Pond after its adapter put the real app into dark mode. `theme` still controls only proofkit's frame treatment; application appearance remains adapter-owned.

## Determinism checklist

- Capture at a fixed logical window size and device scale factor.
- Pass stable logical crop coordinates, not coordinates read from a changing layout unless that is the behavior under test.
- Use committed or generated wallpaper input whose redistribution is acceptable to the consuming app.
- Keep fonts, fixtures, dates, and demo identities deterministic in the app adapter.
- Record the final `content`, `crop`, `canvas`, `theme`, and wallpaper identity in the adapter-owned manifest.

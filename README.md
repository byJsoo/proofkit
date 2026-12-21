# proofkit

![A proofkit-composited capture of Pond Explore](docs/assets/proofkit-demo.png)

*A proofkit-composited capture of [Pond](https://github.com/raphaelsalaja/pond) Explore running against disposable demo data.*

Deterministic proof-media composition for macOS desktop apps.

proofkit helps app-specific capture harnesses produce consistent stills and clips: framed window geometry, crop math, wallpaper compositing, macOS-style chrome, shadows, before/after pairs, and H.264 video composition. It is the shared media core for desktop proof captures, not a complete capture harness by itself.

## What proofkit does — and does not do

proofkit owns:

- frame and crop geometry
- wallpaper compositing
- macOS-style traffic lights and window chrome
- configurable shadows, edges, radius, and presentation details
- before/after image pairing
- video compositing and encoding primitives
- a small scenario-context contract shared by adapters

proofkit deliberately does **not** own:

- launching or closing your app
- framework-specific input automation
- sandbox/profile reset or deterministic seed data
- app routes, selectors, scenarios, or privacy guarantees
- native activation and window-correctness hooks that must compile into an app

Electron, Tauri/WKWebView, and native desktop apps have different windowing and capture behavior. A correct adapter therefore stays close to the app framework; proofkit keeps the visual media pipeline consistent underneath it.

## Documentation

- [Documentation index](docs/README.md) — the mental model, capability map, and demo assets.
- [Composition and presentation](docs/composition.md) — stills, crop geometry, wallpaper, chrome, themes, and before/after pairs.
- [Video pipelines](docs/video.md) — encoded frame sequences and raw bitmap streaming.
- [Adapters and scenarios](docs/adapters.md) — lifecycle ownership, the scenario contract, manifests, and privacy boundaries.
- [`contract.d.ts`](contract.d.ts) — the public TypeScript types.

## Install

Until the first npm release is published, install directly from GitHub:

```bash
npm install github:byJsoo/proofkit
```

The intended npm package name is `@byjsoo/proofkit`.

## Quick start

```js
const { writeFile } = require('node:fs/promises')
const { composeStill } = require('@byjsoo/proofkit')

async function main() {
  const still = await composeStill(windowPng, {
    content: { width: 1440, height: 900 },
    theme: 'light',
    wallpaper: '/absolute/path/to/wallpaper.jpg',
  })

  await writeFile('proof.png', still.image)
}

main()
```

ESM consumers can import the same named exports:

```js
import { composeStill } from '@byjsoo/proofkit'
```

The package is CommonJS-first so Electron `.cjs` harnesses can consume it without a build step, while `index.mjs` provides named ESM exports.

## Important exports

- `normalizeCrop`, `frameLayout`, `sourceCropBox` — deterministic crop and presentation geometry.
- `composeStill` — composite a full-window image onto the framed desktop canvas.
- `writeVideoAssets` + `encodeFramedVideo` — composite externally captured frame sequences, useful for Tauri/WKWebView-style adapters.
- `createRawVideoRecorder` — stream raw BGRA frames into a lossless intermediate before final compositing, useful for Electron adapters that can capture native bitmaps in-process.
- `composePair` / `pairImages` — side-by-side before/after stills.
- `assertScenarioContext` — validate the small common scenario API.

See [`contract.d.ts`](contract.d.ts) for the public types.

## Scenario context contract

Scenarios should be able to rely on this minimum API across adapters:

```text
eval wait waitFor navigate click mouse key type drag shot record
```

`query` is deliberately not part of the common contract: existing adapters have used that name for incompatible operations. Adapter lifecycle interfaces remain framework-owned until clean Electron and Tauri adapters can be extracted without hiding safety-critical behavior.

## Wallpaper

proofkit ships **no bundled wallpaper asset**. Pass an absolute image path through the `wallpaper` option, or omit it to use the built-in neutral gradient. PNG, JPEG and WebP work through `sharp`; HEIC/HEIF files are converted through macOS `sips`. `.madesktop` dynamic wallpaper bundles are not supported directly.

This keeps redistribution simple: proofkit does not republish operating-system wallpaper or third-party artwork. Apps can ship or generate their own backdrop and pass it explicitly.

## Adapter boundary

A typical Electron adapter uses `webContents.capturePage()` or a framework-native bitmap stream, then passes those pixels to proofkit. A typical Tauri/WKWebView adapter captures window bitmaps outside the web process, writes them as frames, and uses `writeVideoAssets` plus `encodeFramedVideo`.

Both styles should preserve app-owned concerns:

1. Launch the real app in a disposable profile or sandbox.
2. Seed deterministic fixtures.
3. Drive public input surfaces.
4. Capture framework-native pixels.
5. Use proofkit for deterministic presentation and encoding.
6. Emit an artifact manifest with the scenario, window, theme, wallpaper, and safety state.

## Scope and platform support

Current scope is macOS desktop proof infrastructure. Windows and Linux need separate occlusion, window-management, and capture behavior; they are not implied by this package.

`ffmpeg` must be available for final video encoding. proofkit checks `FFMPEG`, common Homebrew locations, and then `PATH`.

## Development

```bash
npm install
npm test
```

The repository currently uses the GitHub-sourced package directly in consuming apps. `scripts/sync-into.mjs` exists for maintaining generated vendor copies during early dogfooding; normal consumers should prefer a versioned package dependency once npm publishing is available.

## Acknowledgements

Parts of proofkit began as an extraction and generalization of the MIT-licensed framed proof-capture pipeline in [Pond](https://github.com/raphaelsalaja/pond). [Raphael Salaja](https://github.com/raphaelsalaja) added Pond's original framed PR proof capture tool in [Pond #536](https://github.com/raphaelsalaja/pond/pull/536). Raphael's copyright notice is retained in [`LICENSE`](LICENSE).

The documentation imagery shows Pond running against disposable fixture data. Its backdrop is synthetic artwork created for these docs, not operating-system wallpaper or the separate Tiburon image used in some downstream proof setups.

## License

MIT. Parts of the original proof-composition approach were derived from MIT-licensed work in [Pond](https://github.com/raphaelsalaja/pond); see [`LICENSE`](LICENSE).

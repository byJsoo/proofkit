# proofkit documentation

proofkit is the deterministic media-composition layer inside a desktop proof harness. Your adapter captures truthful pixels from the real app; proofkit turns those pixels into consistent review media.

![A proofkit-composited capture of Pond Explore](assets/proofkit-demo.png)

The demo images show [Pond](https://github.com/raphaelsalaja/pond), the MIT-licensed app whose framed proof-capture pipeline informed parts of proofkit, running against disposable fixture data. Their backdrop is synthetic artwork created for these docs, not operating-system wallpaper or third-party proof artwork.

## The mental model

| Layer | Owner | Responsibility |
| --- | --- | --- |
| App adapter | Your repository | Launch the real app, isolate state, seed fixtures, drive input, capture native pixels, enforce safety checks, write the artifact manifest. |
| proofkit | This package | Crop geometry, scaling, wallpaper, shadows, macOS-style chrome, before/after pairing, video compositing, H.264 encoding, shared contracts. |
| Scenario | Your repository | Exercise the user-visible workflow and call `shot` or `record` at meaningful states. |

This split is deliberate. Electron, Tauri/WKWebView, and native apps have different lifecycle, activation, occlusion, and capture behavior. proofkit does not hide those differences behind a leaky universal harness.

## Guides

- [Composition and presentation](composition.md) — stills, crop geometry, wallpaper, chrome, themes, and before/after pairs.
- [Video pipelines](video.md) — encoded frame sequences and raw bitmap streaming, plus when to use each.
- [Adapters and scenarios](adapters.md) — the adapter boundary, scenario-context contract, lifecycle expectations, and manifest shape.
- [`contract.d.ts`](../contract.d.ts) — the public TypeScript contract.

## What proofkit can compose

| Capability | Main exports | Output |
| --- | --- | --- |
| Full-window stills | `composeStill` | Framed PNG on a deterministic desktop canvas |
| Focused crops | `normalizeCrop`, `frameLayout`, `sourceCropBox`, `extractCrop` | Zoomed or partial-window compositions with deterministic geometry |
| Before/after comparisons | `composePair`, `pairImages` | Side-by-side PNGs |
| External frame-sequence videos | `writeVideoAssets`, `encodeFramedVideo` | H.264 MP4 composited over the static frame layers |
| Raw bitmap videos | `createRawVideoRecorder` | H.264 MP4 streamed from BGRA frames while the scenario runs |
| Presentation customization | `createLayers` and shared chrome options | Light/dark edge treatment, custom wallpaper, shadows, radius, lights, or bare composition |
| Contract validation | `assertScenarioContext` | Early failure when an adapter does not expose the shared scenario API |

## Demo assets

The images in [`assets/`](assets/) are committed so GitHub can render the documentation without a build step. They are curated proof captures rather than generated placeholders: Pond ran in a disposable library, proofkit composited the captures, and the resulting files were copied here unchanged apart from their names.

Recapture them when intentional presentation changes alter the shared frame. Do not replace them with personal libraries, signed-in accounts, operating-system wallpaper, or artwork whose redistribution terms are unclear.

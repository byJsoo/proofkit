# Adapters and scenarios

proofkit is not a complete capture harness. It is the deterministic media core underneath one. A correct adapter stays close to its app framework and owns the behavior that cannot be shared safely across Electron, Tauri/WKWebView, and native applications.

## Responsibility boundary

| Adapter-owned | proofkit-owned |
| --- | --- |
| Launching and closing the real app | Frame and crop geometry |
| Disposable profiles, sandboxes, and fixture seeding | Wallpaper compositing |
| Input automation and route control | macOS-style chrome, edges, and shadows |
| Framework-native pixel capture | Before/after pairing |
| Window activation, occlusion, and correctness checks | Video compositing and encoding primitives |
| Frame pacing and capture-failure policy | Scenario-context validation |
| Artifact manifest and privacy guarantees | Shared media types and constants |

If a behavior determines whether the pixels are truthful, keep it in the adapter. If a behavior determines whether truthful pixels are presented consistently, it belongs in proofkit.

## Adapter lifecycle

A typical adapter follows this order:

1. Launch the real app in a disposable profile or sandbox.
2. Seed deterministic fixtures and demo identities.
3. Put the window offscreen or in a controlled position without stealing user focus.
4. Verify framework-specific activation, visibility, scale factor, and occlusion requirements.
5. Drive public input surfaces rather than implementation shortcuts.
6. Capture native pixels.
7. Use proofkit for stills, pairs, crops, and video encoding.
8. Write an artifact manifest.
9. Dispose the app, profile, fixture data, and temporary capture directories.

The exact ordering of steps 3–5 is framework-specific. For example, a Tauri adapter may verify activation through native code compiled into the app, while an Electron adapter may rely on `webContents` capture behavior and BrowserWindow state.

## Scenario context contract

Scenarios should be able to rely on this minimum API across adapters:

```text
eval wait waitFor navigate click mouse key type drag shot record
```

Validate it early:

```js
import { assertScenarioContext } from '@byjsoo/proofkit'

const context = await adapter.createContext(session, helpers)
assertScenarioContext(context, 'my-app proof scenario context')
```

The methods are intentionally small and imperative:

- `eval` evaluates adapter-scoped JavaScript when no input surface can express the operation.
- `wait` and `waitFor` provide explicit settling.
- `navigate` moves inside the app.
- `click`, `mouse`, `key`, `type`, and `drag` drive user-visible input.
- `shot` writes a still or pair.
- `record` runs an action while writing a clip.

`query` is deliberately not part of the common contract because existing adapters have used that name for incompatible operations. Adapter-specific helpers can still exist beside the shared methods.

## Electron-style adapters

An Electron adapter commonly:

- launches a disposable `BrowserWindow`
- seeds a temporary user-data directory
- uses `webContents.capturePage()` or a native bitmap stream
- converts captured images into cropped/resized BGRA frames
- streams those frames through `createRawVideoRecorder`

Electron-specific lifecycle details such as when the window is visible, whether the app is offscreen, how focus avoidance works, and how reloads affect capture remain in the adapter.

## Tauri/WKWebView-style adapters

A Tauri or WKWebView adapter commonly:

- compiles small native correctness hooks into the proof build
- captures window bitmaps outside the web process
- writes a sequence of encoded frames
- uses `writeVideoAssets` and `encodeFramedVideo`

Native activation, window-number, scale-factor, and menu-bar ownership checks cannot be reproduced inside proofkit. Keep them compiled into the app-side proof support.

## Manifest guidance

proofkit does not write the artifact manifest because it does not know the adapter's safety state or capture policy. A useful manifest normally includes:

- scenario name and source revision
- logical window size, device scale factor, crop, theme, and wallpaper identity
- artifact type, file name, dimensions, duration, and frame rate
- capture timing, duplicated-frame or redundant-frame counts, and maximum capture latency
- window placement, focus, activation, visibility, and occlusion checks
- ffmpeg binary and relevant encoder settings
- errors or degraded states, even when artifacts were still written

Treat the manifest as review evidence, not as a substitute for visually inspecting the media.

## Privacy and trust

The compositor cannot know whether captured content is safe to publish. The adapter and scenario own privacy:

- use neutral demo identities and fixtures
- avoid personal accounts, names, handles, and private content
- isolate browser profiles and application data
- inspect final images and clips before upload
- redact logs and terminal output separately

Do not move privacy-sensitive fixture or account behavior into proofkit merely to make adapters smaller.

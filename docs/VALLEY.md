# Vale of Embers · graphics feasibility batch

Implementation 306d55eef942f486fe71e2fcb4f66927f41b0bb3 on development. One agent, no production or existing save changes. The demo has no storage, package install, server API or external runtime requests. See [assets and licensing](ASSET-REGISTER.md).

## Play on a trusted network

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1 --directory valley` and visit http://127.0.0.1:8000/ with WebGL2 enabled. For a second device on the same trusted Wi-Fi, replace 127.0.0.1 in the command and URL with the computer's LAN IPv4 address. Serve only valley and stop with Ctrl+C. Do not open the HTML through file URLs.

Drag the left stick or use WASD. Drag the landscape to orbit. Reach the luminous gate, then use Return to trail to reset. A top button changes quality immediately. Stats shows rolling callback intervals, p95, buffer size, adaptive scale, view angles, issued triangles, calls, texture count, elapsed time to first submitted render and context losses.

| Preset | Pixel ratio ceiling | Vegetation fraction |
|---|---:|---:|
| Performance | 0.78 | 55% |
| Balanced | 1.0 | 80% |
| Cinematic | 1.4 | 100% |

The renderer caps the buffer at 2.6 million pixels before dynamic scaling. Mean intervals above 36 ms lower scale by ten percentage points to a floor of 60%. Three windows under 25 ms raise it by five points. A window spans at least 750 ms. One slow frame can occupy a whole window. Background time is excluded. Baked vertex shading, instanced cards, simple ridge meshes and a projected contact shadow avoid live shadow maps and postprocessing.

## Focused smoke · 2026-12-16 UTC

Run `node --check valley/valley.js` and `python3 -B tests/valley_smoke.py` from the checkout with Python Playwright and system Chromium. The smoke uses local route interception. Chromium 156.0.8078.79 passed at 1180×820. Two simulated simultaneous contacts changed the objective from 32 to 31 m and view from 0°/7° to 26°/18°. All three selectors responded. The Performance buffer started at 920 px wide, Cinematic and Balanced at 1180 at device ratio 1. Resize to 844×390 passed. No local storage writes. The forced unavailable WebGL2 case showed the expected error. No physical Safari test.

Before synthetic stepping, the final six-frame startup sample showed 1 FPS, 1883.2 ms last-window p95, 3861 ms to first submission and adaptive resolution at 708×492. The headless software environment missed 30 FPS badly. These are startup observations, not a sustained benchmark. The test steps subsequent frames deterministically for inputs only. No visual frame timing should be inferred from those steps.

Balanced opening view measured 59 calls, 99,629 submitted triangles and eight textures. Estimated RGBA8 texture storage including mipmaps is about 22.5 MiB. The entire valley folder is 1,257,177 bytes before HTTP compression, including the license. This single view falls within provisional scene budgets. Actual memory consumption, other viewpoints, long-run stability and GPU timing are unknown.

## Physical iPad Safari acceptance checklist

1. Use a 10th-generation iPad in landscape on trusted Wi-Fi. Record model, iPadOS version, battery and thermal conditions. Start with a cold reload and Balanced. Open Stats and capture startup time, resolution, calls, triangles, textures, FPS and p95.
2. Walk to the gate while rotating with a second thumb. Check multitouch release, terrain following, leg motion, camera clipping and readable controls. Turn through 360°, rotate to portrait and back, and return to the trail five times.
3. Compare identical walks on all three presets. On the preferred setting, run 15 minutes. Record the same counters at minutes 1, 5, 10 and 15 and any stutter, dimming, heat or crashes. Target sustained 30 FPS and about 33.3 ms per frame. Note adaptive scaling and p95 spikes separately.
4. Background and resume Safari several times and reload twice. Record unexpected resets, context losses and whether rendering recovers. A resume without a loss does not test context restoration. No real scene transitions exist yet.

The traveler and terrain are a procedural art study. Scenery has no solid-object collision and the camera can cross vegetation. No party or enemy stress test, combat, customization or production readiness claim. Physical validation remains the gate.

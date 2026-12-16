# Olivia hair-tip screen 009

**A/B result:** The ends can lag the turn independently without moving the hairline or interfering with eyelids. This is a scripted diagnostic, not real-time physics or final character approval. Hair still exposes some flat upper cards from the rear; its motion does not resolve the close-up materials or face design.

## What changed and how it was tested

A single additional position morph affects only the lower rear hair, with an eased spatial mask that is zero on the scalp and the front face. The same authored Walk, face, lights, material and neutral office outfit are used in control and test. The turn is scripted, includes a short lag, and settles to zero. The original binary is untouched. Explicitly undoing the previous extra head twist before mixer evaluation removed a repeat-pose drift that otherwise invalidated the initial A/B.

- At an exaggerated but bounded test input, sampled all 844 hair-material vertices: 566 unweighted vertices moved by under 0.000001 scene units; 148 strongly weighted vertices had a maximum displacement of 0.04489. The remaining vertices smoothly ease between. Hairline stayed put. All eight existing blink inputs tested at 0.90 remained unchanged.
- Ten real Chromium/WebGL 2 renders (four paired front/three-quarter times and one rear A/B) ran without browser or shader errors. Front pairs changed at most 13 pixels above the 8-level RGB threshold at the sampled times; the lower rear comparison showed 62,646 such pixels. This is a visibility check, not a perceptual quality or mobile performance score. A clear offset is visible in the loose rear lengths.
- No collision solver, actual motion tracking, material or outfit upgrade, real iPad FPS, playable integration or new deployment. Preserve earlier builds. No spend, Codex or Work.

Next: verify a more relaxed eye direction and expression for Olivia before committing to wardrobe. Retain this root-fixed mechanism as a diagnostic; if we use it in production, drive it from motion and test it against the final shoulders and collar.

## Reproduce privately

Stage Olivia, same source and rights as [screen 008](OLIVIA-MOTION-SCREEN-008.md), with the existing Three.js runtime. Create output folder `olivia-hair-tips/`. Run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B olivia-hair-tips.py`. Optional `--strip` renders a denser comparison, but it is not required for the test above. No assets or captures are included in this commit.

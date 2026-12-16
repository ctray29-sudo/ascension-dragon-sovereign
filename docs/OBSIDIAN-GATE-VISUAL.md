# Obsidian Gate — environment proof

A new environment composition built from the isolated Gloamwater scene, not an update to either live preview. The placeholder rock lintel is replaced by a six-part navigable 3D fortress assembly: arched entrance, two curtain walls, two round towers and a rear terrace. Added a cooler dusk sky and warmer lantern lighting, switched to a composition with plants and rocks framing the path, and set up reproducible establishing, approach and threshold views. The figure is the existing Sentinel stand-in, not the final character or an Olivia redesign. No combat, progression, menu, dialogue or new gameplay. The scene remains a proof, not reference-level character art.

## Source and reproduction

- Authored masonry: [Modular Fort 01 at Poly Haven](https://polyhaven.com/a/modular_fort_01) under [CC0](https://polyhaven.com/license). `fort-manifest.json` pins the 1K source file URLs, bytes and hashes from Poly Haven's API. Other asset credits are unchanged except for the added kit.
- On this branch, `cd gloamwater; python3 stage-fort.py` pulls the exact geometry and texture files to `art/fort/`. Total additional source payload is about 10 MB, not an iPad memory measurement. Serve the folder statically for keyboard/touch interaction, or run `mkdir -p captures; CHROMIUM_EXECUTABLE=/path/to/chromium python3 verify.py` to run the private screenshot and input gate. The `?still` query exposes the three deterministic review cameras and hides overlays.
- Desktop Chromium WebGL 2 proof, not Safari device certification. A real 10th-generation iPad GPU/FPS test, geometry batching and the final character remain required before any playable release.

## Observed render budget

The captured establishing / approach / threshold frames submitted about 682k / 519k / 386k triangles and 214 / 139 / 70 draw calls, respectively. The opening shot is visibly assembled real geometry rather than a painted skyline, but remains too heavy to make a mobile release claim without optimization and actual device measurements.

The default lean scene keeps all six fortress pieces and both lights. It drops distant cliff draws and four background trees, cuts grass instances, limits pixel ratio and uses a contact shadow rather than the full shadow pass. `?still&full` selects the expensive A/B. Same captured entrance view: 444,409 triangles / 175 draws, versus 681,535 / 214 for the full setup (34.8% fewer submitted triangles; no FPS extrapolation). In simulated Chromium input tests starting just before the arch, keyboard passed Z −15.4 and the touch joystick passed Z −15.4 in the same camera lane. These are not real-device tests. The default asset download still includes the complete 1K kit.

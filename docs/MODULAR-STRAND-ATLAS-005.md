# Modular strand atlas screen 005

**Decision: reject this card conversion for the reference close-up.** Do not spend more on material-only iterations for this groom, rig its ends, dress it as a finalist, or deploy it.

This is a controlled real-time A/B/C test following [screen 004](MODULAR-GROOM-SCREEN-004.md). The same fitted Vitruvian face, same groom/cap geometry (17,328 card triangles plus 1,592 cap triangles), same camera/exposure and same lights were used. The authored Bystedt groom guide data was sampled to transfer normalized small lateral deviations into a strand texture, not represented as photographic or as a physically accurate offline bake. A deterministic script sampled 96 of the 346 authored guides into four tiles. The 512×512 atlas combines pigment and coverage; a separate direction texture records the local deviation slope and modulates a tangent-based highlight. Files: 163,809 and 43,733 bytes; these are diagnostic textures, not measured app payload or iPad memory/FPS.

| Mode | Actual WebGL 2 result |
|---|---|
| Control: previous repeating texture | Hairline reads like a cap; layered ends are jagged. |
| Guide-derived color and coverage | Finer edge texture; the profile still exposes the broad boundaries between ribbons. |
| Guide atlas plus directional highlight | Stronger strand-direction response, especially on the side, but broad shiny streaks accentuate strips and the forehead edge remains unnatural. |

Nine 800×880 captures ran without page or console errors. Relative to control, a max-RGB change above eight levels occurred in 12.44% of profile pixels for atlas-only and 18.83% for directional material. The metric checks that rendered images changed, not how much they improved. No independently animating hair was tested. No accepted visual, costume, gameplay change, asset deployment, spend, Codex or Work.

## Reproduce privately

Prepare Blender demo, extracted guide JSON, review runtime and Vitruvian face maps as in [screen 004](MODULAR-GROOM-SCREEN-004.md). Run `python3 bake-strands.py groom/bystedt-guides.json groom` and `mkdir -p atlas-review; CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B atlas-review.py`. Uses Python Pillow and NumPy for textures and Three.js/WebGL 2 for screenshots. No third-party blend or derived texture/mesh is included; the Bystedt demo is CC BY-SA and distribution would require the relevant attribution and adapted-asset licensing.

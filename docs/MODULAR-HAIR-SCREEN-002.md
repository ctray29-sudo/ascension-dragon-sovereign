# Modular hair screen 002 — December 16, 2026

**Decision: neither fit passes the reference gate. Stop before costume integration.** Keep existing builds untouched. Follow the mandatory acceptance standard and [face screen 001](MODULAR-FACE-SCREEN-001.md). No commercial purchase, Codex, Work, public asset upload, gameplay or engine changes.

## Actual WebGL review

Used the exact Vitruvian head from screen 001, the same iris aperture, neutral ACES/key/fill/rim, and a no-hair control. Captured front, profile, and a scripted blink plus turn, at 800×880 in Chromium/WebGL2. The blink changes both relevant mesh targets. For the bob, checked the five deform bones plus neutral joint and sampled **skinned vertices** after a small controlled flex (513 sampled vertices, maximum displacement 0.0403 in mesh-local units) rather than inferring rigging from a static still. This is a short real-time QA sequence, not a gameplay build or physical iPad measurement.

| Hair module | Tested | Decision |
|---|---|---|
| [Agile Lens Vitruvian spring-bone bob](https://github.com/ibrews/VitruvianGodot/tree/8b643c3e72f39cb2f775ddeeac1612f70a9e1606), repository licenses source character and derived hair textures as CC0; no downloaded executable or Godot script used | Fits the source scalp. Hair follows the turning head; the bend can be driven separately from the blink. The eyebrow area remains readable. Up close, the card sheets and abrupt bright edges are visible; silhouette is a short bob, not the layered lengths/braids in the reference. Hair alone: 242,720 tris, 37.69 MB mesh and 49.48 MB with the three textures actually used (52.09 MB including the unused AO map fetched by the harness). | Useful **mechanics control**, not approved visual hair or a mobile-ready asset. These figures are transfer bytes and topology, not device FPS. No further polish on this exact heavy bob. |
| [Mint Long Female Hairstyle](https://mint.gg/free-3d-models/long-female-hairstyle), listed CC0 | 19,470 tris, 1.69 MB GLB, no skin. At a neutral width/top fit the broader head silhouette still intersects the rigid hairstyle: profile and turning expose an obvious scalp gap above the ear. Static opaque surface and no independently deforming lengths. | Reject this fit. An affordable polygon count and passing front still would not make it a usable hairstyle. |

The next candidate worth reviewing is a sourced or authored **long, layered card groom** with a clear use license, fitted scalp/part, irregular strand edges, and independent root/tip motion before adding costume or expanding roster. No accepted hair asset was found in this screen. The rigged bob cannot be approved via a lighting or wardrobe pass. Physics, full-body cloth/skin deformation, real-device performance and final character fidelity remain unverified.

## Reproduce without publishing private inputs

Use the [face-review harness inventory](MODULAR-FACE-SCREEN-001.md) and the added `hair-review.html`, `hair-review.js` and `hair-review.py` in the same private checkout. From the pinned VitruvianGodot source, stage `godot_project/vitruvian_hair_rigged.glb`, `vit_hair_diffuse.png`, `vit_hair_normal.png`, `vit_hair_opacity.png` and `vit_hair_ao.png` alongside the head maps under `candidates/`. Obtain the GLB via Mint's asset page and name it `mint-long-hair.glb`. Create `hair-review/` for captures. Run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B hair-review.py` (or append `bob` to isolate the rig check). No vendor scripts or external network calls run in the review page.

Source SHA-256 values:
- Vitruvian bob: `3e055dd659ea683b78a9fa5b408d8f534c79ac3aa70f20b77d0820913de4ad03`.
- Mint long hair: `9a35264242f915f4e6a5f4b2d2c6b7dab2e4d5f4adec3c0a56c4eade99a871c3`.

No candidate media, artist files or the user's references are in this commit.

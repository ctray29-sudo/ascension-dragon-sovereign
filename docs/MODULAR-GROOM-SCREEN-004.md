# Modular groom screen 004: authored strands to WebGL cards

**Visual verdict: reject this conversion.** Reusable extraction and fit method verified; no accepted hair, no deployment, no gameplay changes.

Reviewed Luna's checkpoint `147774780cb903e6f310943605436b11aea02d9f`: the cylindrical textured probe was already rendered and rejected, curved locks were geometry-only, and HairDeck needed authenticated inference. None was rerun or published. This test instead used Daniel Bystedt's original authored [Hair Styles demo](https://www.blender.org/download/demo-files/#hair), [official file download](https://www.blender.org/download/demo/geometry-nodes/hair_nodes-female_hair_styles.blend/). Listed as CC BY-SA. The underlying demo, extracted guides, derived geometry and rendered results are kept out of this commit. A release using this material would need attribution and share-alike handling for the adapted asset. No private references were sent to a provider.

## What ran

- Blender 4.3.2, headless, auto-execution off: extracted 346 long groom guides, 30 loose-hair guides, and the authored growth surface (876 vertices, 1,592 triangles).
- Three.js projected rest guides into Vitruvian head space, built crossed ribbons with a local 128 × 512 strand-alpha atlas, and produced 18,772 card vertices and 17,328 card triangles. The third variant added a projected scalp surface (18,920 total groom triangles) and raised roughness.
- Chromium WebGL 2 rendered front, profile and a turned/closed-eye pose for all three variants. These are actual WebGL captures, not concept art. The pose tests only the head and eyelids, not independent hair animation. Payload for a real GLB and physical iPad frame rate remain unmeasured.

| Variant | Observed |
|---|---|
| Wider crossed strips | Asymmetric fall and irregular ends are visibly better than the uniform curtain. Exposed roots and harsh highlights still read as jagged plastic. |
| Narrower crossed strips | Finer ends, but gaps and the combed-strip appearance still visible. No triangle savings; same geometry count at narrower widths. |
| Scalp-fit + matte material | Actual ray hits on the skin pull roots and scalp onto the donor. Fewer bright gaps and less glare, but the flat cap reads as a separate layer and profile lacks convincing hair texture. Not an acceptable final hairstyle. |

Do not rig or costume these outputs. The next distinct test is a properly baked strand color/coverage/direction atlas with strand-aligned lighting and gradual root opacity on the authored groom, rather than continuing to make the ribbons wider or adding a flat dark cap. If that still reads as strips, stop this author-to-card route for the reference close-up.

## Reproduce privately

1. Stage the Three.js review runtime and Vitruvian maps from [screen 001](MODULAR-FACE-SCREEN-001.md).
2. Download the official Bystedt demo into `groom/bystedt.blend` (SHA-256 `1ad6202095c1793678fee7d69a7e9f8b5fdb6e5c293d300eb1062d2d437e8d48`).
3. Run `blender --disable-autoexec -b groom/bystedt.blend --python-exit-code 1 --python extract-guides.py -- groom/bystedt-guides.json`. No addon install required.
4. Create `groom-review/` and run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B groom-review.py`. The diagnostic runs only local inputs and is not part of the game build.

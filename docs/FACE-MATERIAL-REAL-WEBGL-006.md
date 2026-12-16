# Vitruvian facial material test: real WebGL

Ran Luna's [face material harness and prior mock validation](https://github.com/ctray29-sudo/ascension-dragon-sovereign/blob/fecc3815c045c5256bc5c54fa94f8a610776ac2f/docs/luna/015-face-harness-validation.md) against the actual CC0 Vitruvian mesh in Three.js. Four variants, four 800×880 captures each: front, three-quarter, profile, blink. Chromium WebGL 2 reported no console or page errors. All four retained two live eyelid targets. Took no reference or capture data out of the private workspace.

- **A, constant roughness:** the skin is more matte than the other variants. Keep as a stable donor control, not a face approval.
- **B, stock roughness texture:** brings out surface breakup but visibly over-sharpens shine on forehead and nose. The 2K roughness map green-channel median is 140/255 (full range 0–255, 10th–90th percentiles 76–207). B changed 3.16% of front pixels by more than eight RGB levels relative to A.
- **C, added environment light:** lifted the general lighting as well as reflections. C changed 35.43% of front pixels relative to B; highlights still have a waxy finish. That is not an isolated reflection result.
- **D, clearcoat on eyes:** both iris and sclera material variants verified as physical materials, iris stayed visible, but barely any image change versus C from these angles (0.002% of front pixels, 0.0354% at three-quarter). It does not fix the flat appearance of the eyes. The existing occlusion aperture stays; no cornea optics or subsurface scattering simulated.

## Decision

Do not adopt B–D as a production appearance fix. Better authored eye, brow and lash detail, a properly shaded skin material, and a face with a believable expression still matter more than more light passes on this donor. The high-resolution face should be screened under the same limits before rejoining hair or wardrobe. iPad performance and the full playable standard remain unverified. Nothing deployed, purchased, or delegated to Codex or Work.

## Reproduce

Stage the [VitruvianGodot commit 8b643c3](https://github.com/ibrews/VitruvianGodot/tree/8b643c3e72f39cb2f775ddeeac1612f70a9e1606) maps as in face screen 001 and include `godot_project/vit_face_rough.png` as `candidates/vit_face_rough.png`. Stage this copy of Luna's harness with diagnostics next to Three.js; make `face-material-review/` and run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B face-material-review.py`. Source and render assets are not included.

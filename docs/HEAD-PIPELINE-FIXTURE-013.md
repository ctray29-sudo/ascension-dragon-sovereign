# Head pipeline checkpoint 013

## End-to-end result

Following the user's instruction to stop polishing rejected artwork, tested a *different authoring path*, not a revised Olivia or an asset swap. Built a head-only adult phenotype fixture from [Anny's released MakeHuman and Face Units data](https://github.com/naver/anny/tree/8f35dc2df1c4062fd2fae86734f9705de50c0c2b). The conversion uses only trusted installed Blender and plain geometry/target files; no PyTorch, third-party scripts, install, sign-in, or reference upload. Base mesh and targets are the documented CC0 data; credit MakeHuman/MPFB2 and Face Units creator Mika Suomi.

- Blender exported 212,816 bytes: separate head and eye objects, 4,354 quads total (8,708 exported triangles), three named expression shapes, 718 nonzero eyelid delta entries per side and 2,225 for jaw.
- Actual Three.js neutral, profile, rear and forced-blink captures rendered privately. With fixed camera and lighting, switching both eyelid targets changed 39,214 pixels, bounded to x=121–571, y=421–595. This is a verified facial deformation, not a body rig, continuous animation, playable character, or iPad test. Jaw was asset-verified only.
- The in-engine face is visibly still a clay model: no iris shaders or licensed realistic hand-authored skin, no lashes, no groom, no body motion. **Fails the reference standard; do not ship or spend time dressing it.** Keep the fixture as a lightweight test for future facial exports, not as the lead model.
- Confirmed the live [AiZity Valery page](https://aizity.com/assets/free-3d-model-download/rigged-young-woman-in-sportswear-3d-model) explicitly requires sign-in to download. Stopped without signing in, acquiring Valery, or testing it. FLAME's [official terms](https://flame.is.tue.mpg.de/modellicense.html) distinguish the commercial 2023 Open edition from other editions. Not acquired or tested; geometry alone does not supply skin or groom.

The higher-value next step is an artist-quality textured face and groom with a documented redistribution route, or the documented MetaHuman authoring workstation workflow when authorized, followed by export into the existing WebGL runtime. No graphics deployment, gameplay change, engine switch, or spending.

## Fixture reproduction

In a separate working directory, create `data/` and `candidates/`. Download raw files from the pinned upstream revision. Use `src/anny/data/mpfb2/3dobjs/base.obj` as `data/base.obj` (SHA-256 `8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c`) and `src/anny/data/mpfb2/targets/macrodetails/asian-female-young.target.gz` as `data/adult.target.gz` (SHA-256 `ee17da733288434e5b6fa120497f1fa6e72bf7faad5d694b0431d7275139170d`). From `src/anny/data/faceunits01/targets/faceunits/`, use the original `eyeBlinkLeft.target`, `eyeBlinkRight.target`, and `jawOpen.target` in `data/`. Run `blender -b --disable-autoexec -t 3 -P /path/to/build_head.py` from that working directory. The script writes only an isolated fixture; none of the upstream binaries or captures is committed.

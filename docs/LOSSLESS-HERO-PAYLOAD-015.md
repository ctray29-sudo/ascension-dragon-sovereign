# Lossless browser character delivery 015

This is a delivery improvement for the eventual artist-quality character, not a replacement model. The source is the unapproved HumanForge human fixture from screen 014, tested privately and not committed. No existing play link changed.

- Source GLB **7,202,108 bytes**, packed GLB **4,954,736 bytes**, down **31.2%**. Ten PNG textures became lossless WebP after comparing all decoded pixels. Already compact format data stayed as supplied.
- Independently verified all 18 buffer views outside the converted images remained byte-identical. Nine skin records, face morphs, meshes, scene nodes, and materials were unchanged. This particular fixture has no embedded body clips; an animation path is not claimed from its render.
- Four fixed-condition, actual Chromium/Three.js renders (full body, facial close-up, profile, rear) were **pixel-identical** before and after. These are draw-output checks, not GPU performance numbers. The workstation-free size test works; the face remains rejected.
- The all-JPEG Noble specimen is a no-op: no larger copy is created. An existing output is never overwritten. The final packer reproduced the tested GLB exactly.

Use a private directory with original and packed variants. The packer uses the existing Python/Pillow runtime, no downloads or installations. Run `python pack_lossless_webp.py hero-original.glb hero-webp.glb`. Save matched captures as `internal/hero-original-{full,head,profile,back}.png` and similarly for `hero-webp`, then run `python compare_payload.py hero-original.glb hero-webp.glb full head profile back`. Use the matching branch's standard Three.js loader and single embedded-buffer GLBs. The compact file requires the [EXT_texture_webp extension](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_texture_webp); retain the unmodified original for a runtime that cannot load it.

This reduces download bytes only. Decoded texture dimensions, mip allocation, and GPU residency are not reduced. Real iPad Safari support and sustained frame rate are unverified for this candidate. True GPU texture compression or a lower-tier texture budget needs a separate capture and device check. Do not treat these transport savings as meeting the visual acceptance standard.

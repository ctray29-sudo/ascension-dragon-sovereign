# Authored rig and scan intake 011

Screened after reading CHARACTER-VISUAL-ACCEPTANCE and Luna's latest report (7c10d61). No gameplay edits, installs, account actions, or deployments.

## Tested: Attractor Mechanic (rejected)
- [Asset and CC0 manifest](https://github.com/s0ck3t/VideoIntoBlenderModel/blob/c1f1fa8f01524d60197c4d65306349e266d339cb/assets/licences.json); FBX SHA-256 e6d104626d2ea92c77e90341f415f5c0b60fef2cb600351ced803e58e326deac.
- Inspected and converted the original embedded-texture FBX in Blender 4.3.2 (background, autoexec disabled). The actual imported skin had 52 joints, not the 61 described in the project overview. Single surface/material, 63,995 triangles, 4K albedo, 52 named facial morphs, no bundled animation clips. Export was 70,392,920 bytes; dropping morph normals gave 27,895,064 bytes (60.4% smaller), preserving all morph names and the skin.
- The first browser run timed out on the full export. The smaller version rendered private WebGL front/profile, full body, rear and forced-blink views. Both blink target slots were found and their exported deltas are nonzero, but the neutral and forced-blink screenshots were byte-identical. That is not a verified blink. No locomotion or device test claimed.
- The corrected upright close-up is unequivocally stylized: hard facets, painted-looking eyes, thick triangular hair, no independently animated groom. The outfit is modern. Relative to the three supplied sheets, it is not a candidate for integration, polish, or publication.

## Screened for access and licensing, not rendered
- [Digital Reality Lab](https://www.digitalrealitylab.com/sample-model/): Isabella is an actual adult rigged scan; Joy is a facial-expression scan set. Both downloads on the public page open a form, so neither was acquired. Their terms permit attributed use but prohibit distributing original or derivative models separately. Not cleared for a loose asset on the web.
- [Renderpeople](https://renderpeople.com/general-terms-and-conditions/): Sophia is useful as a scan benchmark, not a safe web donor. The publisher explicitly bars providing the 3D file in a way third parties can download or extract. A third-party copy does not supersede that condition.
- Mint's public head-bust example is static with one fused surface/material; another static donor would repeat the hair/eyes/rig bottleneck.

Decision: do not invest in cosmetic edits to these models. Keep the fitted armor study separate and require either a substantially better head with separately controllable eyes/hair and redistribution rights, or run the documented MetaHuman/Blender workstation fallback when compute and account access are authorized. Current previews unchanged; actual 10th-generation iPad performance remains unverified.

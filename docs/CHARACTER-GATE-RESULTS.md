# Character intake gate — December 16, 2026

**Decision: none of the screened candidates passed the mandatory visual standard. No playable candidate was published.** Both Lake of the Dawn and Gloamwater remain fallback checkpoints, not visual approvals. User reference sheets were inspected privately and are not in this repository.

## In-engine comparison, not concept art

Three.js r160/WebGL2, Chromium with software WebGL, 780 × 880. Each candidate was framed from the front, in a face close-up and from the back under the same neutral key/fill/rim setup. Rigged candidates were also rendered at a real keyframed walk pose. That demonstrates animation data can be played, not continuous deformation quality or iPad FPS.

| Source | Verified bundle | Verdict |
|---|---|---|
| [Grab3D Desert Queen](https://grab3d.com/models/characters/queen/) | 13,557,928 bytes; 24 joints, walk/run, one material with base/normal/metallic–roughness maps, no face morphs | Reject as final. Convincing eye placement in close-up, but short/hidden hair, simpler fabric geometry and trim, and no facial deformation. |
| [Mint Fantasy Queen](https://mint.gg/free-3d-models/fantasy-queen-character) | 2,026,684 bytes; no skin or animation channels | Reject. Dress silhouette reads from a distance, but close-up shows details smeared into the face and crown, and the mesh is attached to a display plinth. |
| [Grab3D Woman Base Mesh](https://grab3d.com/models/characters/woman-base-character/) | 12,902,608 bytes; 24 joints, walk/run, one material with base/normal/metallic–roughness maps, no face morphs | Strongest facial base only; not a character that passes. The calm expression, nose and eyes read better than existing prototypes, but the pulled-back hairstyle lacks separate moving locks, and the base has no fantasy clothing or face controls. Rigging cannot supply those missing assets. |

The publishers identify the screened assets as CC0. None of the downloads, screenshots, or private reference files are redistributed here. Comparing against the sheets: polished fitted armor and layered fabric must keep their shape in motion; hair should have distinct locks/braids and convincing edges; the face needs stable skin detail, expressive eyes, and believable deformation. Do not count a static face or close-up-only framing as acceptance. An engine change alone does not create that art.

## Next route and infrastructure gates

1. First obtain or author a materially better face/body and a costume **as separately riggable pieces**, with redistribution provenance. Use Blender to fit a tailored costume and bind it with controlled weights, build separate hair cards and braids with their own bones, and check elbows, shoulders, hips and hem in motion. Use normal/roughness maps, soft key and rim light, and 2K mobile textures before spending on renderer changes. Re-screen an actual close-up and full body, then an animated idle/turn/walk with touch control before any release.
2. A stronger face route is [MetaHuman Creator in Unreal](https://dev.epicgames.com/documentation/metahuman/getting-started-with-metahuman-creator-in-unreal-engine?lang=en-US), with Core Data and a GPU-enabled workstation. [Epic's authoring guidance](https://dev.epicgames.com/documentation/metahuman/metahuman-hardware-requirements-in-unreal-engine?application_version=5.8) lists 32 GB system RAM and a 3070-class 8 GB graphics card. The present cloud workspace exposes no GPU. [Epic says the tool is free under its applicable revenue terms](https://www.metahuman.com/license), but that is not a permission to post extractable raw character files to a public repository. Verify the redistribution terms for the selected packaged route and separately verify outfit/groom rights before deployment. The authoring stack was not run or tested here.
3. [Epic’s mobile profile](https://dev.epicgames.com/documentation/en-US/metahuman/platform-support-and-lod-specifications-for-metahumans) starts at LOD 3 with hair cards, 2K textures and no ray tracing. A native iPad release adds a [Mac/Xcode/signing workflow](https://dev.epicgames.com/documentation/unreal-engine/ios-ipados-tvos-quick-start-guide-for-unreal-engine?lang=en-US), then validation on a physical tenth-generation iPad. That is not required for the first facial-quality test or for the existing browser fallback. Keep the browser runtime initially if licensed assets export cleanly and pass; a native route is a separate decision.
4. Do not jump to high-VRAM image-to-mesh systems as a shortcut. [TRELLIS.2 upstream](https://github.com/microsoft/TRELLIS.2) lists a 24 GB NVIDIA GPU, and [Hunyuan3D-2.1](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1) lists 21 GB for texture generation and 29 GB for its full pipeline. Neither a static GLB nor a flattering front render supplies a dressed facial and body rig. Buying a GPU, license, or asset has not been justified by these tests.

## Repeating the neutral-scene check

The source-free harness in `tools/character-quality/` loads only the named local GLBs. Copy three.js r160, loaders/GLTFLoader.js and utils/BufferGeometryUtils.js from the verified Gloamwater checkpoint into that directory (preserve the relative paths and library notice). Retrieve the following original GLBs manually from their verified source pages (or the pinned public links) into `candidates/`; do not use private reference files as textures or upload them to a generation service.

- `grab-queen.glb`: <https://grab3d.com/dl/queen-rigged/queen-rigged.glb>, SHA-256 `1e7e11b1bddc817fcbe4453a6dcb73fff1c73be017c7883a5172a525682d209a`.
- `mint-queen.glb`: publisher [download page](https://mint.gg/free-3d-models/fantasy-queen-character), SHA-256 `64a49d3bc8caa363176574f50ce67b959a2e36ea11e4cd4ec60a816d31c6a210`.
- `grab-base.glb`: <https://grab3d.com/dl/woman-base-character-rigged/woman-base-character-rigged.glb>, SHA-256 `ea49ef6644dfcaa503b2e009f37b43cf6b2069501201552dc10a5b5ab1fc8bfa`.

Run `mkdir -p internal; CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B review.py grab-queen mint-queen grab-base` from the harness directory with Python Playwright available. Inspect the actual output images, not the candidate marketing thumbnails. No live project, saves, or shared-allowance task changed during this screen.

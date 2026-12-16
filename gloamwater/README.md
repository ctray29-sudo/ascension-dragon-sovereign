# Gloamwater: isolated ASCENSION visual proof

One adult woman and one woodland ravine. This is deliberately not a game build, a new Vale region, a combat demo, or a file migration. It has no save, menus, progression or combat. The existing ASCENSION branches and site are untouched. Move with keyboard or touch and orbit freely.

## Runtime decision
- Use the already-proven Three.js r160 / WebGL2 baseline to deliver a static no-install iPad link. The signature look comes from an authored skinned character and scans, not an engine migration.
- Installed Godot 4.8 was considered. [Godot's Web exporter](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html) requires Compatibility/WebGL2 and documents Safari differences. Its Forward+/Mobile visual pipeline does not carry into that browser build. Native iPad packaging would add an installation/signing path; it is not needed to evaluate this scene.
- Blender 4.3.2 is the offline asset tool, not the runtime. Blender Studio Rain v4 could not be opened by this version; studio Rain v3.3 did open with embedded code disabled. The export and scan simplification are scripted. The original rig is credited and the derivative has different costume materials and an original in-place locomotion cycle.

## Asset rights and rebuild
- [Blender Studio Rain v3](https://studio.blender.org/characters/rain/v3/), CC BY 4.0. Credit: **Rain Rig (CC) Blender Foundation | studio.blender.org**. Director/rig author attribution on the source page. Use the unmodified official ZIP from that page and extract it under ignored `source/`. Use `blender -b --disable-autoexec "source/Rain v3.3/rain_v3.2.blend" --python-exit-code 9 --python tools/export-rain.py -- dist/art/rain.glb`.
- [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01), [Coast Rocks 02](https://polyhaven.com/a/coast_rocks_02), [Rock Path](https://polyhaven.com/a/rock_path), and [Mossy Forest](https://polyhaven.com/a/mossy_forest), [Fern 02](https://polyhaven.com/a/fern_02), and [Dead Tree Trunk](https://polyhaven.com/a/dead_tree_trunk): [Poly Haven CC0](https://polyhaven.com/license). The acquisition script validates official byte counts and hashes. The large cliff scan was decimated from 1,260,423 to 40,000 triangles by `tools/pack-cliff.py`; the original stays out of the deployment.
- Three.js r160 and official r160 GLTFLoader, RGBELoader and BufferGeometryUtils: MIT; bundled notice. No external asset requests at play time.

## Verification
Run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B tools/smoke.py` from the checkout. Headless Chromium is a functional test, not a physical iPad performance measurement.

The trunk scan goes through the same Blender simplifier: `blender -b --disable-autoexec --python-exit-code 9 --python tools/pack-cliff.py -- source/raw-dead-tree/dead_tree_trunk_1k.gltf dist/art/trunk.glb 7800`. It drops from 101,802 to 7,799 triangles and retains the original textures. Neither raw scan is served.

## Sentinel revision
The default is a realistic-proportioned human rig with original braided hair and layered cloth and metal details from Ara 3D Gen's Dahomey Warrior preset. No weapon is included. The original Rain rig is preserved at `?look=rain` and remains the fallback if the new GLB cannot load. This is a different visual direction, not a gameplay branch. CMU's recorded in-place walk is blended with the idle clip. The bundle includes the MakeHuman/CMU terms and acknowledgements. `tools/sentinel.json` records the input for the integrity-verified, dependency-free Ara 3D Gen v0.29.1 CLI. Export with `ara3d export --params tools/sentinel.json --animations idle,walk --detail medium --out <dir>`; unpacked raw export is reduced with `python3 tools/compact-avatar.py <raw.glb> dist/art/sentinel.glb`. The added leaf-litter texture is [Leaves Forest Ground](https://polyhaven.com/a/leaves_forest_ground), Poly Haven CC0.

Grass Medium 01 is another [Poly Haven CC0 model](https://polyhaven.com/a/grass_medium_01). Costume materials are adjusted in the scene for light and palette.

## Forest canopy revision
Ten instances of [Poly Haven Tree Small 02](https://polyhaven.com/a/tree_small_02) (CC0) frame the trail and cover the backdrop seam. The source tree's 2,062,487 triangles are reduced to 15,599 per shared tree: seeded spatial sampling selects leaf clusters and their UVs, enlarging them to preserve the canopy silhouette, while Blender simplifies the leaves, trunk, and branches. Only the two closest trunks and branches cast shadows; leaves use alpha cutout. Input, rigs, faces, and control logic stay unchanged. The reduced WebGL tree was rendered alongside the Sentinel and verified in the browser; no measured iPad FPS is claimed.

To rebuild it, download Tree Small 02 glTF at 1K from Poly Haven's asset page, preserving its external texture paths. Run `python3 tools/thin-canopy.py <raw/tree_small_02_1k.gltf> <raw/thin.gltf>`, then `blender -b --disable-autoexec --python-exit-code 9 --python tools/pack-tree.py -- <raw/thin.gltf> <staged-tree.glb>`, then `python3 tools/compact-avatar.py <staged-tree.glb> dist/art/forest-tree.glb`.

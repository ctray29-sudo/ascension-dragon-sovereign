# Purpose-built armor screen 010

**Result: stronger armor reference, not an approved character or runtime asset.** The Vesper outfit mixed contemporary clothing and a custom cape. To avoid layering on it again, screened a new, complete, purpose-built [Female Knight from Grab3D](https://grab3d.com/models/characters/female-knight/) whose publisher lists it as CC0. This is distinct from the Desert Queen and Woman Base tested previously. Reviewed the mandatory visual acceptance and Luna's latest reachable branch before choosing the task.

Actual Chromium/WebGL2 captures: front, face, profile, rear, and two original Walk samples for each of the source and a Blender test export, under matched neutral lighting. The armor has a fitted cuirass, fluted steel, separate-looking tassets and coherent edging; the shapes still read through the stride. The gold-edge/steel contrast is a more useful silhouette benchmark than Vesper's jacket. Neither file gives an acceptable close-up: painted-looking eyes, roughly clumped short hair, and no facial deformation channels. The original still does not match the requested hair and face. The lighter export also introduces obvious surface artifacts near the mouth and jaw. Do not publish or replace a live character with it. The armor is not a separate outfit in this asset and would need a correctly separated and fitted rig to reuse.

| Test source | Geometry | File | Rig and animations |
|---|---:|---:|---|
| Source, downloaded from the vendor | 300,000 tris | 17,701,480 bytes | 24 joints, Walk and Run, zero facial morphs |
| Blender collapse test | 78,000 tris | 7,089,004 bytes | 24 joints, Walk and Run, zero facial morphs |

The lean file is 74% fewer triangles and about 60% fewer transfer bytes. Both versions loaded and displayed actual changed Walk poses. These measures are not original-equivalent fidelity, production optimization, or device FPS.

Related candidate screened by terms only: [Darkplates Dark Fantasy Witch](https://darkplates.itch.io/dark-fantasy-witch-free) comes in a downloadable GLB with body animation, but its public terms restrict distribution of raw/extractable files. A loose GLB in our browser build and public source tree is not cleared. It was not acquired, rendered or approved. No external accounts, payments, equipment changes, or shared allowance use.

## Reproduce

Stage the neutral review runtime described in [the earlier gate](CHARACTER-GATE-RESULTS.md). Download the publisher's [plain rigged GLB](https://grab3d.com/dl/female-knight-rigged/female-knight-rigged.glb) to `candidates/grab-knight.glb`. Observed SHA-256 `7f2d2eb73459e06925ada798b3e0ff779ba93255552d2177c4c5a0fbdd83eb4d`. The Blender 4.3.2 diagnostic uses `blender --disable-autoexec -b --python-exit-code 1 --python reduce-knight.py -- candidates/grab-knight.glb candidates/grab-knight-lean.glb`. Then run `mkdir -p internal; CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B review.py grab-knight grab-knight-lean`. No vendor binaries, photos, or renders committed. Existing builds, saves and gameplay unchanged.

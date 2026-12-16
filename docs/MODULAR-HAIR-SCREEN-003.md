# Modular hair screen 003: lightweight authored proxies

**Decision: all three fail the close-up gate.** This is an isolated real-time intake, not an approved character, animation test for the hairstyle, device benchmark, or new playable release.

Compared three new authored MakeHuman system hairstyles, separately exported by [CharacterCreator at e41b9b4](https://github.com/kblood/CharacterCreator/blob/e41b9b4368fe923ea2d83e4e635b898ce233d815/LICENSE-NOTES.md), on the same Vitruvian face under the previous neutral lighting. The [original system asset list](https://www.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) and exporter document CC0. Nine 800 × 880 Chromium/WebGL screenshots: front, profile, and a turned head during blink for each style. Two face mesh nodes retained eyelid control. No candidate or reference imagery is published here.

| Candidate | Indexed triangles / GLB bytes | Observed in WebGL |
|---|---:|---|
| Braid | 5,518 / 1,842,008 | Strongest silhouette; broad painted locks, obvious polygonal plaits and one eye mostly covered. Changing fit did not add strands. |
| Long center part | 4,108 / 1,545,168 | Readable front part; large flat sheets and scalp breaks in profile and three-quarter views. |
| Ponytail | 5,352 / 1,825,960 | Cleanest scalp fit after shifting backward, but thin tail, blunt hairline and repetitive strand treatment make it a poor close-up match. |

The incoming GLBs are skinned to a 53-joint *body* rig, not an independent groom rig. An initial raw load gave stretched geometry: the files default roughly ninety mutually exclusive body-shape controls to 1. The rest-only comparison explicitly strips those morph inputs and previews the authored vertices without transferring donor skinning. Capture motion is a head turn and eyelid change, not hair swing. Do not infer independence or iPad performance from these captures.

**Next experiment:** compare a layered, authored strand groom baked to mobile cards rather than another off-the-shelf low-detail proxy. Look for explicit redistribution permission, individual hairline break-up and no scalp gaps before rigging ends. Do not add wardrobe, change engine, replace a live build or resume gameplay for a visual fail.

## Reproduce

Stage the Vitruvian head and its maps alongside the private harness as in [screen 001](MODULAR-FACE-SCREEN-001.md). From the pinned CharacterCreator tree fetch only `output/hair_braid01.glb`, `output/hair_long01.glb`, and `output/hair_ponytail01.glb` as `candidates/mh-<style>.glb`. Run `mkdir -p proxy-hair-review; CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B proxy-hair-review.py`. No project/vendor scripts run.

SHA-256 in order:
- `ff1bb5c33a0ae9f172a2fa44b9dab8ea4c48760ad41d744ad09732814bf370eb`
- `d340fff458f920dd16dcc80493a1a33207b00c6bbfb08c4c53aba54704a78818`
- `944efb6fb4bc223017697d4838ba27ec95c58866f2c98eac661e32f50467ebed`

# Asset register (candidate list and verified prototype files)
| Candidate | Source | Reported license | Role | Gate |
|---|---|---|---|---|
| MakeHuman-based Ara 3D Gen | https://ara3dgen.com/ | MIT tool, CC0 characters per site | Realistic adult rigged human exports | Verify exact export license, morph support, clothing fit, triangle count |
| Ultimate Monsters | https://quaternius.com/packs/ultimatemonsters.html | CC0 per creator | Animated low-poly dragon prototype | Verify dragon file and animation clips; not final art |
| Forest Ground 01, Rocky Trail, Aerial Grass Rock | https://polyhaven.com/ | CC0 candidate | Terrain textures | Verify individual pages and download size |
| Grass 005, Moss 002, Bricks 104 | https://ambientcg.com/ | CC0 candidate | Ground and architecture materials | Verify individual pages |

For each imported file record source URL, creator, exact license evidence, retrieval date, hash, file size, triangle count, texture memory, animation clips, modifications and test result. No unverified or paid assets. No third-party code execution without review. No final realistic dragon selected.

## Vale of Embers · isolated WebGL2 experiment · 2026-12-16 UTC

Downloaded the following public source files on the date above. Poly Haven releases its assets under [CC0 1.0](https://polyhaven.com/license), including modified redistribution. Verified each source against the file size and MD5 in Poly Haven's asset API before conversion. SHA-256 below identifies the original bytes. Paths in the distribution table are relative to valley/.

| Asset and artist | Exact source and original size | SHA-256 | Conversion |
|---|---|---|---|
| [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) · Rob Tuytel | [1K JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/aerial_grass_rock/aerial_grass_rock_diff_1k.jpg) · 666655 B | 57b8041bfe0d0f01430e4dbaad45e7ddddf0a9fc97317f90dbc51f7b0d9e1b5d | WebP quality 83 |
| [Rocky Trail](https://polyhaven.com/a/rocky_trail) · Amal Kumar | [1K JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rocky_trail/rocky_trail_diff_1k.jpg) · 1076180 B | 7f20d83cd4a67f9c38abf72f39f5a3749a962e90bdc156998be027b1227a5bd6 | WebP quality 83 |
| [Qwantani Dusk 2 Pure Sky](https://polyhaven.com/a/qwantani_dusk_2_puresky) · Greg Zaal and Jarod Guest | [2K HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/qwantani_dusk_2_puresky_2k.hdr) · 4612798 B | 440d1b5d29c79bea0985a13777642df6829e80399602a9d5f39bc20203ae6d1b | RGBE decode, exposure and tone mapping, saturation adjustment, WebP quality 86 |

[Three.js authors](https://github.com/mrdoob/three.js/tree/r160) · [exact npm archive 0.160.1](https://registry.npmjs.org/three/-/three-0.160.1.tgz). Checked npm SHA-512 integrity, MIT notice, dependency and install-hook declarations and browser module network and dynamic execution paths. No install scripts or package manager used. Copied build/three.module.min.js unchanged as three.js and retained [MIT license](../valley/THREE-LICENSE.txt). The prototype uses local texture URLs only. This review is scoped to this experiment.

| Distributed file | Bytes | Estimated RGBA8 with mipmaps | SHA-256 |
|---|---:|---:|---|
| aerial_grass_rock.webp | 226568 | 5.33 MiB | ee87119aee58a3c7ff779150f82eb62a1268c04784e893f049420fbd42ed678d |
| rocky_trail.webp | 321664 | 5.33 MiB | db1ec53735bfc4da347ad3581400c3888018419989229d1abf3edab9b358b2af |
| dusk.webp | 17060 | 10.67 MiB | a824ff83be5f8f30daff310d05c5e803ef5cf9a2cf250d84d1eafa686510c174 |
| three.js | 670681 | N/A | 3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6 |
| THREE-LICENSE.txt | 1081 | N/A | 852e0e8699169bf9f6fdc6bda3e682d078dcbc738b5d33e74df594721bff271d |

All five distributed files are textures, library code or license text, with no imported triangles, skeletons or animation clips. The landscape, vegetation cards, gate, articulated traveler, cloth and walk motion are original procedural prototype work in valley/valley.js. Five generated canvas maps add about 1.19 MiB with mipmaps. The estimate excludes geometry, framebuffer, browser copies and driver overhead. See [test notes](VALLEY.md) for rendered counts. No third-party character model, paid asset or generated concept image was imported.

## Vale Dragonbound visual pass

The playable Dragonbound reuses the existing MakeHuman-derived [portrait assets](../portraits/PROVENANCE.md), with the existing [CC0 license](../portraits/LICENSE.ASSETS.md). See that record for the upstream revision limitation. The game uses the female head/neck, eyes, brows, lashes and ponytail only; it crops neck geometry at runtime. Armor, mantle and moving weapon are original procedural geometry. The player references are not bundled. No new third-party download, commercial asset or export. The optional head loads asynchronously; failed assets leave the procedural fallback in place.

The later fitted-body pass keeps original procedural geometry and reuses the already checked-in MakeHuman male portrait and short hair for the Vanguard, under the same recorded CC0 provenance and limitations. Both portrait sets have fallback meshes. No reference images were bundled.

Ranger and Warden reuse the same already-licensed female portrait geometry and textures at runtime with variant proportions and material tint. Bow, staff, quiver and cloth panels are new original procedural geometry, not external assets. No new license or download was required.

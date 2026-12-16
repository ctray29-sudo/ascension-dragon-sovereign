# ASCENSION: one-region redesign
The previous overhaul roadmap is on hold. Preserve development, production and the existing playable preview and saves. Work on the redesign branch; replace the preview only after an integrated candidate has been tested. This document takes precedence over old milestones on the redesign branch.

One region, the Glasswake Vale: a frontier camp at the foot of a ruined sun-gate, a forest trail, and a blackglass nest. Give the region a striking silhouette from the first camera view, one emotionally readable color palette, and a memorable fight. No new regions or boss-count targets until the first is enjoyable.

The loop: choose four adult characters' appearances, gear and roles; explore with responsive touch; defeat enemies with manual combat or optional intelligent Auto; earn a choice that changes what the party can do on the next run. Pawns should react to attacks, wounded allies and skill openings independently without mirroring the player. Strong silhouettes, fitted costume layers, expressive animation and flashy but readable effects matter more than raw details or world size. Distinct adult high-fantasy glamour in costume cuts and styling; no licensed visual copied.

Retain the proven Three.js WebGL2 and touch baseline for now. Switch only if measured results indicate a better runtime. Prefer original geometry, verified licensed reusable assets, texture atlases and baked light over expensive live shadows. Tune a single stable visual profile on 10th-generation iPad Safari. Require a sustained real-device 30 FPS target and touch/save checks before signing off; headless regression is functional verification, not a performance claim.

First change: Ashfang's original blackglass model replaces the shared recolor on the redesign branch, including new silhouette, layered plates, wing membranes, and mouth/wing tells, and a wider combat camera to keep the larger boss visible. No rebalance or new attack this batch. Next: establish the visual target in a rendered playthrough, then design a signature attack with a meaningful party decision and a visible reward.

## Signature attack: Glassfire Sweep
At 64% health or less, Ashfang alternates normal breath with a heavier sweep. A violet lane locks to the hero's position at windup and stays fixed for about 1.24 seconds. Stepping out of it, timing a manual roll or allowing Auto to dodge in place all use the same hit check. A ready Guardbreak cancels it; a nearby Vanguard can Intercept, and threatened Ranger and Warden pawns seek the nearest side. The sweep respects wards and hits only living party members still in its cone. Reduced-motion mode retains the static warning but suppresses the impact flash. No new saves, assets or production changes.

## First fight-changing reward: Glassheart
Ashfang's first clear unlocks a toggle at Emberwatch: Ember Edge lowers the Flame Arc opener's Assault cost from 15 to 5 Bond and adds 18 finishing damage, or Kin Ward makes Vanguard Intercept available every 3.75 seconds rather than 5 and reduces intercepted damage to 40% rather than 55%. Neither is required. Switch at camp, not mid-fight; older saves with four clears unlock the relic without a replay. This is the first reward choice, not a full equipment system. Continue encounter art, party feel and skill effects before expanding the route.

Guardbreak now drives a low blue shockwave and forward brace; Flame Arc has a distinct rotated slash pose and two amber ribbons. A fixed pool of sparks adds hit feedback without spawning objects as hits land. Cape motion now pivots at the shoulders to avoid passing through the body during strikes. The reduced-motion setting suppresses these effects, not the strike, HUD or lane warning.

## Blackglass Crucible
Ashfang now fights in a basalt clearing past the Sun Gate. The terrain uses a localized mineral palette and lowers greenery in the arena only. Original jagged columns outside the walkable bounds frame the fight; old amber seams stay distinct from the violet warning. The space reuses existing terrain maps, adds five batched scenery meshes and changes no traversal or save rules.

## Party style
At Emberwatch, edit the hero and all three pawns independently. Feminine or masculine portrait models, facial and body presets, complexion, hair color and armor dyes appear on the playable rigs. Inspect from the front, three-quarter angle, or back. A per-member reset restores their starting appearance. All options are cosmetic. An independent versioned cosmetic save preserves campaign and legacy progress, and unsupported stored data is not overwritten. Existing licensed portraits are shared between rigs. Advanced sliders, additional hair meshes and final costume/face fidelity remain open.

Dragonbound close-up pass: the live rig uses an original layered fur collar, leather texture on the shoulder plates and instanced hand stitching. Party Style can zoom to the face and uses separate warm key and cool rim lights only in the editor. Aligned the imported eye UVs with the actual iris texture so the close-up no longer shows the blank atlas corner. The gameplay renderer keeps its existing light budget. This is an art increment, not a reference-quality or device-performance sign-off.

The Dragonbound duelist outfit replaces bulky torso and shoulder pieces with a shaped leather coat, muted metal piping, an articulated single pauldron and split hip panels. The collar softens the neck seam and moves with the existing hero rig; armor dye remains cosmetic.

Warden now wears fitted ivory-and-blue raiment with independently moving skirt panels. Sanctuary has a distinct two-arm staff cast and a rising secondary sigil, suppressed in reduced motion. Healing, timing and save rules are unchanged.

Vanguard wears a fitted steel-and-slate kit with an articulated kite shield that lifts for Intercept. Ranger wears a slimmer green field coat with a visible quiver strap and short drape that does not get in the way of the bow. Their in-game dye options still apply to the new outer shells.

## Rendering budget
For the same all-four-portraits opening view (Balanced, 1180×820, fixed simulation time, Chromium/WebGL), static joint batching reduced draw calls from 236 to 216 with the same 186,912 rendered triangles. The rig construction combined 56 static parts across the full party. Dyes, articulated joints and effects remain separate where needed. This metric is not FPS, device compatibility, or a thermal test. To repeat it, run `CHROMIUM_EXECUTABLE=/path/to/chromium python3 -B tests/rig_render_measure.py /path/to/6c2a3fd-checkout /path/to/candidate-checkout`.

Performance terrain keeps all original grid samples in and around the walkable corridor, including boss arenas. It uses every other column on distant shoulders, retaining original vertex heights, UVs, normals, material weights and the same scenery random seed. Balanced and Cinematic still use the original geometry. With identical opening camera and Performance settings, Chromium submitted 169,370 triangles instead of 182,802, with the same 216 draw calls. The complete five-fight touch/save smoke passed with Performance selected after each reload. Neither figure measures real iPad FPS or sustained thermals. Reproduce with `tests/rig_render_measure.py <10fa428 checkout> <candidate checkout> --terrain`.

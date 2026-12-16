# ASCENSION: one-region redesign
The previous overhaul roadmap is on hold. Preserve development, production and the existing playable preview and saves. Work on the redesign branch; replace the preview only after an integrated candidate has been tested. This document takes precedence over old milestones on the redesign branch.

One region, the Glasswake Vale: a frontier camp at the foot of a ruined sun-gate, a forest trail, and a blackglass nest. Give the region a striking silhouette from the first camera view, one emotionally readable color palette, and a memorable fight. No new regions or boss-count targets until the first is enjoyable.

The loop: choose four adult characters' appearances, gear and roles; explore with responsive touch; defeat enemies with manual combat or optional intelligent Auto; earn a choice that changes what the party can do on the next run. Pawns should react to attacks, wounded allies and skill openings independently without mirroring the player. Strong silhouettes, fitted costume layers, expressive animation and flashy but readable effects matter more than raw details or world size. Distinct adult high-fantasy glamour in costume cuts and styling; no licensed visual copied.

Retain the proven Three.js WebGL2 and touch baseline for now. Switch only if measured results indicate a better runtime. Prefer original geometry, verified licensed reusable assets, texture atlases and baked light over expensive live shadows. Tune a single stable visual profile on 10th-generation iPad Safari. Require a sustained real-device 30 FPS target and touch/save checks before signing off; headless regression is functional verification, not a performance claim.

First change: Ashfang's original blackglass model replaces the shared recolor on the redesign branch, including new silhouette, layered plates, wing membranes, and mouth/wing tells, and a wider combat camera to keep the larger boss visible. No rebalance or new attack this batch. Next: establish the visual target in a rendered playthrough, then design a signature attack with a meaningful party decision and a visible reward.

## Signature attack: Glassfire Sweep
At 64% health or less, Ashfang alternates normal breath with a heavier sweep. A violet lane locks to the hero's position at windup and stays fixed for about 1.24 seconds. Stepping out of it, timing a manual roll or allowing Auto to dodge in place all use the same hit check. A ready Guardbreak cancels it; a nearby Vanguard can Intercept, and threatened Ranger and Warden pawns seek the nearest side. The sweep respects wards and hits only living party members still in its cone. Reduced-motion mode retains the static warning but suppresses the impact flash. No new saves, assets or production changes.

The next pass should add a reward that changes the next fight, then continue encounter art and skill effects. Avoid expanding the route to fill a checklist.

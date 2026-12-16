# Development status

**Region redesign branch**: [One-region direction](REGION-DIRECTION.md) supersedes the earlier roadmaps here. The current live Vale is unchanged. This branch introduces original blackglass Ashfang art, wider combat framing and the Glassfire Sweep phase. Browser coverage checks a touch roll, Auto response and pawn sidestep; the Glassheart reward introduces two camp-switchable combat perks. Guardbreak and Flame Arc now have distinct poses and bounded impact effects. Ashfang now has a dedicated Blackglass Crucible with basalt scenery and an intact traversal route. The four-member camp editor now saves independent appearance presets. Dragonbound now has a layered fur collar, fitted duelist coat and a lit face close-up. The Warden, Vanguard and Ranger have fitted role outfits and clearer cast/shield motion. Static joint batching cut the same rendered opening from 236 to 216 draw calls, without removing triangles. Performance mode now renders 13,432 fewer opening triangles in Chromium while keeping the walkable terrain detailed. The five-fight touch/save smoke passed in Performance. Physical iPad performance, advanced face/body sliders, and full art polish remain open.

## ASCENSION · integrated Vale chapter · 2026-12-16 UTC

Pawn skill pass: the Vanguard uses Intercept to reduce nearby dragonfire damage, the Ranger follows Guardbreak with Piercing Arrow, and the Warden uses Sanctuary on critically wounded allies. Chromium verifies all three in the Ashfang encounter and clears the five-boss route. Full class kits, combat animation/VFX polish and physical iPad performance remain open.

Combo prototype: Strike–Strike–Assault (Guardbreak) interrupts a windup and staggers the boss. Strike–Assault–Strike (Flame Arc) lands a heavier finisher; Assault costs 15 Bond off the single-strike opener and 30 otherwise. Both were verified in the same Ashfang browser fight. Additional pawn combo synergies, 3D animation polish and physical iPad validation are still open.

Ranger and Warden art pass: distinct green/leather and ivory/sapphire costumes, all four textured faces, and a hand-mounted bow and staff that move with the existing attack and heal animations. New polished-encounter milestones remain separate; final art and physical iPad checks are open.

Body and motion pass: custom tapered torso and limbs, independent elbows and knees, fitted armor and boots, plus a textured Vanguard face. The portrait sources were already in the repo; real-device performance and final costumes remain open. The new [Vale release gate](VALE-OPERATIONS.md) automates the existing regressions and rejects stale staged builds.

Playtest follow-up: the Rematch button takes returning players directly to a ready boss. It shows the wait when all are cooling down. Manual Dodge now performs a forward roll while Auto still dodges in place.

Playtest follow-up: defeated bosses return for rematches after 60 seconds. Four touch controls now show meaningful feedback or animate at camp. Chromium checked touch responses, all five fights, a timed rematch, and no duplicate rewards.

Dragonbound visual pass: textured face and hair from the existing MakeHuman portrait with original leather, bronze trim, fur silhouette and a weapon that moves with the arm. Chromium confirmed asset load, graceful fallback, five boss wins and save carryover. This is one upgraded playable character, not final art or iPad performance approval.

Pawn milestone: three roles choose positioning and act without hero input. Procedural combat poses and reusable hit/heal effects are integrated. Chromium verified their independent actions in Manual and cleared the full five-boss route. Realistic rigged character art and real iPad performance remain open.

Route extension: Ashfang and Nightshear bring the route to five dragon fights. The six chapter-state tests and full Chromium smoke verify that existing three-win saves keep their gear and continue directly to Ashfang.

Playtest fix: Auto now times a stationary dodge during dragonfire instead of repeatedly retreating and re-approaching. No save format changes. The Chromium smoke includes a regression check during the telegraph.

Direct development batch, about 5 active minutes. The existing valley combat entry now has one continuous three-encounter route, camp upgrades, Manual/Assist/Auto, boss telegraphs and an isolated autosave. [Gameplay, test evidence and limitations](VALE-CHAPTER.md). Five new Node tests, eleven existing game tests and one Chromium functional smoke passed. No production deployment. Realistic rigged characters, full customization/class evolution, flight and physical iPad sign-off remain open. Next bounded batch: one improved rigged character in the playable Vale, approximately 20–25 active minutes for the first art integration pass. The cross-project percentages below are historical and do not represent game release readiness.

**2026-12-16 · 77% complete · 23 of 30 milestones · 420–845 active minutes remaining**

Earlier cycle only · Titan independently reviewed changes since the [development baseline](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/70af5db04d1ba540276063149450aacead5c0cf7). **56 automated tests passed, 0 failed.** The Chromium smoke suite also passed. Physical iPad Safari testing remains open. No production deployment.

## ASCENSION · isolated graphics experiment

[306d55e](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/306d55eef942f486fe71e2fcb4f66927f41b0bb3) · Nova solo, 100% of this bounded implementation batch, 0 active minutes remaining in scope. One Chromium smoke suite passed, zero functional failures. Balanced opening view measured 59 draw calls and 99,629 triangles. The software renderer showed 1 FPS at startup and missed the 30 FPS target. Physical iPad Safari, thermal stability and party load remain unverified. No independent agent ran this batch. The earlier project percentages below remain unchanged pending hardware validation.

[Preview, measurements and physical test](VALLEY.md) · [Asset register](ASSET-REGISTER.md)

## Capability decisions

Scout evaluated four additional candidates. Mercury ran six synthetic interface tests and Titan independently verified them. No new installation or account access. The tests do not establish vendor runtime compatibility.

| Candidate | Score | Action |
|---|---|---|
| Context7 | 83 | Requires further review. Mixed Phaser versions reproduced. Allow 45–90 optional review minutes. |
| Firecrawl | 64 | Rejected for now. Existing public reads suffice. |
| Obsidian | 68 | Rejected for integration. Use the new local counts-only Markdown export. |
| Remotion | 47 | Deferred until a video deliverable is needed. |

[Review and sources](SCOUT.md#additional-capabilities) · [Skill inventory](SKILLS.md) · [Security gates](SKILL-SECURITY.md)

## Assignments and next steps

Owners are responsible for the next assignment. This table does not track live execution. Time estimates exclude waiting for hardware, data, approvals and future scheduled runs.

| Project | Progress | Agent assignment | Blocker or next gate | Minutes left |
|---|---|---|---|---:|
| ASCENSION | 70% ███████░░░ | Atlas and Luna · expand creatures and animation | Physical iPad Safari profiling and save checks | 120–240 |
| Nova 2.0 | 60% ██████░░░░ | Vega · isolate private tools and memory | Private infrastructure and approval for AI integration | 150–300 |
| Offline research | 70% ███████░░░ | Orion · validate retrieval and historical results | Verified demo isolation, instrument terms and historical inputs | 120–240 |
| Skills | 80% ████████░░ | Mercury and Titan · assess behavior and compatibility | Independent clearance before activation | 20–45 |
| Coordination | 80% ████████░░ | Nova and Titan · verify the next scheduled handoff | Await the next report | 10–20 |
| Scout | 100% ██████████ | Scout · compare capabilities every three days | Four additions screened. Context7 remains under review | 0 this sweep, 20–40 next |

## Completed milestones and verification

| Project | Latest completed work | Tests passed / failed | Verified evidence |
|---|---|---|---|
| ASCENSION | Combat effects reuse graphics and the HUD skips unchanged fields | 11 / 0 | [a1b085f](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/a1b085f58c5d43d5a06cf6373091e8eaa78e44f1) |
| Nova 2.0 | Download aggregate review counts as local Markdown | 9 / 0 | [3ffb719](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/3ffb7194c5b01aa3296a30a858654a8a81134373) |
| Offline research | Synthetic spread and slippage stress tests | 17 / 0 | Verified locally only |
| Skills | Integrity checks for the isolated skill inventory | 10 / 0 | Verified locally only · [review](SKILL-SECURITY.md) |
| Coordination | Restart checks and browser failure tests | 3 / 0 plus Chromium pass | [97e5eeb](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/97e5eeb), [c47d2a5](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/c47d2a5) |
| Scout | 16 candidates classified in total. Four added this cycle. | 6 / 0 synthetic checks | [4a2b97a](https://github.com/ctray29-sudo/ascension-dragon-sovereign/commit/4a2b97a5a7b7107406bb5343e2774e1e1076340f) |

Each project has five milestones. Roster expansion and data retrieval each earn half credit for their completed first part. Progress remains unchanged because these improvements extend existing milestones. The total excludes future sweeps and optional WebKit and Context7 assessments. Local test results are included in the aggregate without publishing private revisions or inputs.

[Milestone history](PROGRESS.md) · [Restart instructions](RESUME.md)

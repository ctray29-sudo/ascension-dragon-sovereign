# Development dashboard · 2026-12-15

Each row counts five equally weighted milestones. Combined progress is 22 of 30 (73% ███████░░░). This measures the defined development cycle. It does not establish production readiness. Estimates cover active engineering after dependencies arrive, excluding external waiting and future discovery cycles.

| Project | Milestones | Owner and current assignment | Final checks passed / failed | Verified development history | Remaining minutes |
|---|---|---|---|---|---|
| ASCENSION | ██████░░░░ 60% | Atlas and Luna · expand roster and profile | 7 / 0 + Chromium | 69cb996 | 180–360 |
| Nova 2.0 | ██████░░░░ 60% | Vega · private service design | 5 / 0 + Chromium | 77d3c98 | 150–300 |
| Offline trading research | ██████░░░░ 60% | Orion · await data validation | 7 / 0 | Separate local research only | 120–240 |
| Skills | ████████░░ 80% | Mercury and Titan · review activation | 5 hashes and 3 discovery entries / 0 | b5139a1 documentation only | 20–45 |
| Coordination | ████████░░ 80% | Nova and Titan · next handoff audit | 2 browser runs / 0 | 77d3c98 and b5139a1 | 10–20 |
| Scout | ██████████ 100% | Scout · repeat change review | 11 classified / 0 missing | b5139a1 | 0 this sweep, 20–40 next |

Nineteen distinct automated tests passed, zero failed. Browser checks are shared across projects. Combined remaining estimate is 480–965 active minutes. Independent checks used the same code as the development push. Main and the public entry page were left unchanged.

## ASCENSION
Completed original Empress, dragon and citadel illustrations as one art milestone, manual and automatic combat with upgrades as one gameplay milestone, and compatibility checks for isolated saves. Remaining work covers additional warrior and creature art with richer animation, then hardware optimization and Safari sign-off. Chose a separate lab and automatic fallback art. Tested 1180×820 touch and 844×390 controls in Chromium. Reduced-motion testing at 1024×768 gave 33.4 ms median and 66.7 ms p95 over 61 samples versus 50.1 ms baseline p95. Real device unavailable. No production release authorized.

## Nova 2.0
Completed rule routing and priority, concurrent bounded workers, and local summary history with audit and failure tests. Remaining milestones are a private service with scoped tools and durable memory, then substantive independent evaluation and approved AI integration. Chose four workers, one retry and no model provider. Service infrastructure and model budget are unavailable. See NOVA-2.md.

## Offline trading research
Completed documented API review and offline decoding, simulated risk controls and execution, and synthetic split testing with costs. Remaining milestones are verified demo identity and data retrieval, then real historical validation. Chose long-only research and a conservative daily budget. No account access, orders or financial details belong in this repo.

## Skills
Completed six repository reviews, a pinned Markdown shortlist, content and integrity checks, and isolated discovery. Runtime behavior and final activation review remain. Chose to keep all candidates outside the active project. See SKILLS.md and SKILL-SECURITY.md. Unsigned revisions limit provenance assurance.

## Coordination
Completed native specialist allocation, worktree isolation, independent reruns and delivery verification. Remaining milestone is validation of the next scheduled handoff. Separate local research storage and non-personal integration authorship were chosen to protect privacy. Future runs depend on tool access.

## Scout
Completed inventory, evidence sampling, scoring, classification and recurring schedule verification. See SCOUT.md. No automatic installation. Next assignment compares changes every three days. Missing provenance or vulnerability evidence blocks approval regardless of score.

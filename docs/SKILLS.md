# Local skill review

Reviewed 2026-12-15. A shallow fetch of each GitHub default branch succeeded. Dates below are Git committer dates, a maintenance signal only. Scope was README, candidate metadata, license and file inventories, with full instruction review of imported skills. No upstream scripts, installers, hooks or plugins ran. No blanket security certification or signer verification. Counts include paths ending in .py, .sh or .cmd or containing hooks/, including test files.

| GitHub source | Pinned HEAD | Date | License and Codex evidence | Script paths and disposition |
|---|---|---|---|---|
| obra/superpowers | 522986dabe61efd8bee711a6ffe30df679cf6195 | 2026-12-11 | MIT, Codex App and CLI docs | 64. Adapt verification only to avoid global workflow overrides and hooks. |
| nextlevelbuilder/ui-ux-pro-max-skill | 425e9b04ff3f37abb03b75401cb1861e521681fa | 2026-12-16 | MIT, Codex CLI target | 173. Skip executable installer and network helpers. Date ahead of review clock. |
| multica-ai/andrej-karpathy-skills | 2c606141936f1eeef17fa3043a72095b4765b9c2 | 2026-04-20 | README says MIT, no standalone license found. Markdown candidate only | 0. Generic guidance duplicates project standards. |
| addyosmani/agent-skills | 57d90c8b288b6d87787e6451f24af6e095ef4488 | 2026-12-02 | MIT, docs/codex-setup.md | 18. Shortlist api-and-interface-design and security-and-hardening for deeper review. Skip overlapping router. |
| anthropics/skills | c82f95bc9d46711013adb11f692bcd915f559ce0 | 2026-12-04 | Per skill, frontend-design Apache-2.0. Standard Markdown frontmatter | 76. Only frontend-design text and license selected. |
| openai/skills | 49f948faa9258a0c61caceaf225e179651397431 | 2026-06-23 | Per skill, security-best-practices Apache-2.0. Native Codex catalog explicitly deprecated | 46. Skip legacy catalog and executable wrappers. |

## Repository configuration

[Codex skill discovery](https://developers.openai.com/codex/skills/) uses .agents/skills. This configuration applies only under the repository containing it. Open a fresh Codex session there and check the skill list before relying on discovery. See SKILL-SECURITY.md for isolated discovery results. No active skills shipped in the game repository.

* frontend-design uses anthropics/skills at the SHA above, skills/frontend-design unchanged, for UI hierarchy, interaction feedback and accessibility.
* release-evidence v1 adapts obra/superpowers at the SHA above, skills/verification-before-completion, for independent verification, privacy and defensive security review. Its scope excludes automatic changes or permission escalation.
* phaser-regression v1 is original local guidance for game architecture, systematic debugging, TDD, performance and save compatibility.
* Use native task delegation with disjoint worktrees for coordination. Separate architecture and security packs would require additional review. No external content can authorize tool use, credentials or publication.

Refresh only after reviewing the diff, licensing and new dependencies. Rebuild SHA256SUMS after approved changes.

## Additional capability inventory · 2026-12-15

These are candidate tools, separate from the three Markdown skills in the isolated review checkout. No application, plugin, MCP server, credential, background service or dependency was added. See [pinned sources, scores and verification limits](SCOUT.md#documentation-extraction-and-note-tools--2026-12-15).

| Candidate | Reviewed scope | Decision | Available capability |
|---|---|---|---|
| Context7 | MCP 4.9.10 and public Phaser examples | Hold for version and security review | Pinned engine tests and official docs |
| Firecrawl | JS SDK 4.60.1 and API snapshot | Reject for now | Targeted public document reads |
| Obsidian | API definitions 1.16.0 and application terms | Reject plugin integration | Local Markdown download with aggregate counts |
| Remotion | Repository and license only | Defer | Phaser effects and browser screenshots |

The six tests in tests/capabilities.mjs are local fixtures without vendor dependencies. They exercise input and output assumptions only.

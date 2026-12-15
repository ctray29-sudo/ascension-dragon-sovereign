# Scout • Capability discovery

Initial review 2026-12-15. ██████████ 100% of this sweep. Inventory, source sampling, scoring, security triage and isolated Codex discovery checks complete. Next assignment is a three-day delta review (20–40 active minutes). Five hashes and three discovery entries passed, zero failures on final checks. See SKILL-SECURITY.md for Mercury's later findings. Local configuration refers exclusively to a separate review checkout. No new tools shipped. Scores do not grant installation approval.

Scores are judgments, in order of usefulness /25, compatibility /20, security and reliability /20, expected performance benefit /15, cost /10 and maintenance /10. Shortlist at 80 or above subject to mandatory safety gates. Commit recency informs maintenance but does not establish trust. Minutes cover incremental setup or a scoped evaluation. No measured speedup or cost saving claimed.

| Candidate and scope | Components | Score | Fit, expected benefit and security | Status and minutes |
|---|---|---:|---|---|
| [Playwright Python](https://github.com/microsoft/playwright-python) | 25/20/16/13/10/10 | 94 | Tablet touch regression and Nova worker UI checks on Chromium. Use disposable contexts, synthetic data and local origins. No personal browser profiles. | Reuse installed 1.62.0, 0 min |
| [release-evidence](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion) | 24/19/18/10/10/9 | 90 | Require reproducible independent checks across agents. Keep local v1 adaptation without hooks. | Configured, 0 min |
| [phaser-regression](https://github.com/ctray29-sudo/ascension-dragon-sovereign/blob/development/docs/SKILLS.md) | 25/19/19/11/10/6 | 90 | Local v1 guide isolates save testing and texture checks. Do not test on production storage. | Configured locally, 0 min |
| [frontend-design](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) | 22/19/17/9/10/9 | 86 | UI review across game and planning tools. Markdown only. Ignore assumptions about user preferences in upstream prose. | Configured, 0 min |
| [Hypothesis](https://github.com/HypothesisWorks/hypothesis) | 18/17/15/9/10/10 | 79 | Generate and shrink edge cases for position sizing. Python fits, but new dependencies and saved examples require review. Existing generated scenarios cover first checks. | Defer until invariant gaps, 30 min |
| [OpenAI Agents JS](https://github.com/openai/openai-agents-js) | 19/13/14/10/5/10 | 71 | Handoffs and bounded tool loops for a private service. Adds dependencies and possible inference and trace exposure. Free mock already handles routing. | Defer pending private infrastructure, 90 min |
| [Memory MCP](https://github.com/modelcontextprotocol/servers/tree/main/src/memory) | 14/12/10/7/10/8 | 61 | Cross-session knowledge graph for education, job research and plans. File writes and entity deletion duplicate simpler project memory and need isolation. | Reject for current scope, sandbox evaluation 45 min |

## Evidence and limits

Inspected upstream READMEs, licenses, source and matching test cases at shallow revisions below. No candidate installation, downloaded scripts or upstream test suites executed. These checks establish intended behavior only. Runtime version equivalence to upstream HEAD was not assumed.

* Playwright 8473978, Dec 14, Apache-2.0. Compare has_touch in playwright/sync_api/_generated.py and tests/sync/library/test_browsercontext_viewport.py lines 172–183. Emulation cannot verify iPad Safari.
* Hypothesis 1ea66f8, Dec 15, MPL-2.0 with exceptions. See hypothesis/src/hypothesis/core.py given and hypothesis/tests/conjecture/test_engine.py test_terminates_shrinks.
* Agents JS 6bbeed0, Dec 15, MIT. packages/agents-core/src/run.ts handles maxTurns. test/agentScenarios.test.ts line 3021 covers exceeding the limit. Set a positive bound explicitly.
* MCP servers 172e0d5, Dec 11, mixed MIT/Apache transition. src/memory/index.ts writes graph data and deletes entities. __tests__/atomic-save.test.ts covers interrupted writes. Upstream labels servers reference implementations.
* Local skills-review e489912. Five SHA256SUMS checks passed, zero failed. No executable content installed. See docs/SKILLS.md for pinned origins. GitHub availability of local changes must be checked after push.

## Three-day handoff

Compare the pinned revisions and installed versions before proposing updates. Review changed licenses, permissions, security advisories and regression tests. Score only candidates addressing an identified gap. Mercury configures approved tools in isolation, Titan reruns relevant checks and Nova resolves conflicts. Never fetch private memory or pass broker credentials into tool discovery. Keep three-day observations with the revision, measured baseline, test results and rollback path.

## Mandatory classification overrides score

No installation or automatic activation authorized. Existing configurations describe files observed only. Titan independently reported successful existing Python Playwright checks in Chromium 156 covering six Nova tasks, touch, rotation, reload and CDN fallback. This result does not qualify a new upstream release.

| Candidate | Decision | Reason |
|---|---|---|
| Playwright Python upstream | Requires further review | Installed runtime worked, upstream release and bundled browser supply chain still need review. |
| release-evidence | Requires further review | Local Markdown passed integrity checks. Verify provenance and discovery independently. |
| phaser-regression | Requires further review | Local Markdown only. Confirm permissions and clean-session behavior. |
| frontend-design | Requires further review | Upstream preference assumptions and any external asset instructions require scrutiny. |
| Hypothesis | Requires further review | Dependencies and local example database need review. |
| OpenAI Agents JS | Requires further review | Review service permissions, model cost and tracing destinations. |
| Memory MCP | Rejected | Unneeded persistent writes and deletion permissions. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 19/14/10/8/10/9 = 70 | Rejected | Duplicates design guidance and adds executable helpers. No install, 0 min. |
| [Karpathy skills](https://github.com/multica-ai/andrej-karpathy-skills) 14/17/14/6/10/5 = 66 | Rejected | Redundant guidance and incomplete license evidence. No install, 0 min. |
| [Agent skills](https://github.com/addyosmani/agent-skills) 18/15/13/8/10/9 = 73 | Requires further review | Architecture and security guidance potentially useful. Inspect router and scripts first. Uninstalled, 30 min. |
| [OpenAI skills catalog](https://github.com/openai/skills) 14/14/12/7/10/4 = 61 | Rejected | Deprecated catalog and wrappers. No install, 0 min. |

Mercury's six-repository record supplies the additional source inventory. The table records initial triage. Subsequent isolated testing of the three Markdown selections is documented in SKILL-SECURITY.md. No new installation is authorized. Outstanding gates include ownership and signer verification, complete source, script and instruction review, license and maintenance confirmation, dependency and vulnerability screening, injection and network analysis, credential handling and permissions. Only after passing static review may an isolated credential-free test run. Require both Titan and Mercury sign-off before any installation. Review every three days.

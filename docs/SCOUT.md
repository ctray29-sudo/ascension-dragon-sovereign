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
# Scout discovery delta • WebKit browser coverage

**Requires further review.** 85/100 (usefulness 24, compatibility 17, security and reliability 12, performance benefit 12, cost 10, maintenance 10). Shortlisted only. No approval for isolated testing, installation or release. $0 software fees expected. Allow 45–90 active minutes for version-specific review, provisioning assessment and comparison after access, excluding an OS image rebuild. No benchmark or runtime tests performed. Prior Chromium passes do not count for WebKit.

The three-day inventory already covers Python Playwright. Reuse its test harness and add a second engine to catch layout, storage and input regressions in ASCENSION and Nova. This would add engine coverage without a new automation framework. [Browser documentation](https://github.com/microsoft/playwright/blob/5330e10dae9fb789d1b9d96895c5f8bdc6552ed8/docs/src/browsers.md#webkit) identifies patched WebKit and platform differences. Keep physical iPad Safari sign-off separate.

## Reproducible static evidence for Titan

* [Microsoft Playwright](https://github.com/microsoft/playwright/tree/5330e10dae9fb789d1b9d96895c5f8bdc6552ed8) commit dated 2026-12-15, Apache-2.0 wrapper. browser_patches/webkit/UPSTREAM_CONFIG.sh pins WebKit/WebKit ce8f317d. Engine and bundled library licensing, signer and artifact origin remain unverified. Snapshot freshness alone cannot establish security.
* Local Python 1.62.0 driver/package/browsers.json requires revision **2336** (26.5). Upstream packages/playwright-core/browsers.json defaults to **2411** (27.2). Do not substitute versions. No launcher found under /opt or the default home cache. The existing Python binding exposes webkit. Upstream tests/playwright-test/playwright.spec.ts lines 261–268 exercise launch, new page, language and close. This is source evidence only.
* packages/playwright-core/src/server/webkit/webkit.ts inherits environment and uses inspector pipe on Linux. browser_patches/webkit/pw_run.sh selects headless WPE or GTK and can resolve a checkout from HOME or WK_CHECKOUT_PATH and modify shared-library paths. Risk includes untrusted executable selection and inherited secrets. Registry index references network archive downloads. No credential requirement found in these launch paths. Treat instructions, arguments, pages and artifacts as untrusted. No upstream commands executed.

## Gates before any use

Mercury must resolve exact release ownership and artifact integrity, inspect version-matched scripts, dependencies, instruction and injection risks, licenses and outstanding WebKit and OS advisories. These checks remain incomplete. No privileged dependency installer. Escalate infrastructure changes for approval. After static clearance only, use a disposable unprivileged, credential-free environment with empty home, allowlisted environment, no external network, local fixtures and fixed arguments. Titan should compare the same landscape touch, rotation, summon, reload, storage isolation, worker and offline tests across engines. Record independent results and timings. Require Mercury and Titan approval before installation.

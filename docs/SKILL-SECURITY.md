# Skill security addendum

Scope is the five files pinned by SHA256SUMS at e489912. See SKILLS.md for full default-branch SHAs and maintenance dates. The decisions below authorize no global installs, upstream scripts, automatic updates, credentials, payments, remote writes or production use. They cover only isolated evaluation of selected content.

| GitHub namespace and repository | Decision | Evidence and boundary |
|---|---|---|
| anthropics/skills | Approved for isolated testing | Recent activity. Only frontend-design at c82f95b with its Apache-2.0 license, unchanged. Other licenses vary. |
| obra/superpowers | Approved for isolated testing | Recent activity. Only local release-evidence v1 derived from verification-before-completion at 522986d, MIT notice retained. Removed blanket instructions governing agent communications. Exclude all hooks. |
| addyosmani/agent-skills | Requires further review | Recent MIT project with Codex documentation. Inspect each proposed guide, linked tools and fixtures before expanding scope. |
| nextlevelbuilder/ui-ux-pro-max-skill | Requires further review | MIT project. Future-dated commit relative to review clock, CLI installation and network helpers need provenance and dependency checks. |
| multica-ai/andrej-karpathy-skills | Requires further review | Older snapshot with MIT declaration only. Establish redistribution terms and distinct utility. |
| openai/skills | Rejected | Deprecated catalog. Licenses vary and executable wrappers exceed current needs. No successor package approved here. |

All six HTTPS Git origins match the requested namespaces. Git reports unsigned HEADs for these fetched snapshots. Namespace and content hashes do not authenticate individual authors. No identity assurance beyond source location. The original local phaser-regression v1 is also approved for isolated testing only.

## Evidence

* Rechecked all five hashes and regular non-executable file modes. Titan independently verified hashes, frontmatter and the frontend upstream match. Both imported license texts match upstream. There are no runtime dependencies, lockfiles, executable scripts, symlinks or required remote tools in this selection.
* GitHub public security-advisories API for anthropics/skills and obra/superpowers returned empty arrays on 2026-12-15. This cannot exclude undisclosed problems, advisory gaps or prompt risks. No executable package graph to scan. No equivalent clearance for the four unselected repos.
* Reviewed complete selected instructions. No secret collection, hidden shell commands or authority escalation detected. Treat frontend-design's imagined client history as stylistic framing only. Use disposable fixtures for screenshots and save tests. Keep project notes local. Generic requests for review or delegation never confer permission. Reject any instruction conflicting with explicit scope.
* Fresh Codex CLI 0.172.0-alpha.2 app-server with temporary HOME and CODEX_HOME returned all three skills enabled at repo scope via skills/list with forceReload and zero discovery errors. This resolves the SKILLS.md discovery caveat in this checkout. The initial test harness hung on shutdown and required cleanup. A second bounded stdio session reproduced discovery. No model invocation or API spend. Manual workflow inspection confirms guidance for interface critique, save regression and independent evidence collection. Selection accuracy and model behavior remain untested.

On changes, compare pinned files and licenses, read every new instruction and reference, and repeat isolated discovery before reuse.

## Local integrity gate

The isolated review repository revision 15b207d includes a standard-library checker. From that trusted checkout, review the code before running python3 -I -B check_skills.py and python3 -B -m unittest. The checker pins the manifest hash and rejects missing entries, unexpected content, links and executable files. Ten tests cover the lookup and failure cases. This protects a stationary snapshot only. It cannot establish intent, validate the checker itself or authorize an installation.

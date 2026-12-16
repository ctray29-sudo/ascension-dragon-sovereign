# NOVA operating safeguards

Effective for future NOVA changes by cooperating agents:
- Use a separate branch and pull request. Require a successful NOVA Security / security check and explicit owner approval before merging. Do not bypass failed or missing checks. This is an operating policy, not an enforced GitHub ruleset.
- Keep GitHub Actions contents read-only, checkout credentials disabled, isolated ephemeral runners and pinned scanner versions. Never execute candidate agent skills or untrusted project code as part of review.
- Do not grant new permissions, connect accounts, spend money, or publish private snapshots without explicit owner authorization.
- Keep credentials in authorized secret stores only. The CI pattern check is limited and does not replace comprehensive secret scanning.
- Keep commit and CI run links as audit evidence. Before significant changes create a recovery branch. Initial recovery branch: nova-security-backup-20261216.
- Emergency stop: cancel active NOVA GitHub Actions from Actions UI and disable its workflow if necessary. Pause any relevant ChatGPT automation separately. This is a manual procedure, not a connected global kill switch.
- No new agent execution permissions are granted. ASCENSION stays paused.

## Owner-only enforcement
GitHub repository Settings > Rules > Rulesets: create a branch ruleset targeting main, require pull requests and the security status check, restrict bypass, block force pushes and deletion. Review repository-wide impact first: main also hosts ASCENSION. The current connector cannot configure these settings. Owner approval must be performed by an authorized reviewer; GitHub does not allow authors to approve their own pull requests.

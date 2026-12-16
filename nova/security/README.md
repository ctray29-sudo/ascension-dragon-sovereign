# NOVA security gate

Scope: public NOVA source and proposed public skills. No access to hosted ChatGPT agent internals. No private snapshots, personal files, or credentials are scan targets.

- Cisco Skill Scanner: cisco-ai-skill-scanner==2.3.3, static/core analysis of nova/security/skills; no LLM or cloud analyzer.
- Datadog GuardDog: guarddog==3.2.0, scan Python/npm dependency manifests if present and review JavaScript-based GitHub Actions used by the NOVA security workflow. Keep sandbox enabled; fail rather than disable it.
- Socket Firewall Free: use the pinned SocketDev/action in firewall-free mode; prefix scanner dependency installation with sfw. It sends package metadata and anonymous telemetry to Socket; confirmed malware is blocked, suspected or unknown packages are not guaranteed to be blocked. Full Socket manifest scanning requires its own token and is not enabled.
- Snyk Agent Scan: official standalone scanner requires a SNYK_TOKEN and calls Snyk analysis services. No token provisioned. Do not send private agent configs. For an approved public skill only, use the documented snyk-agent-scan CLI with an authorized token; do not store it in source. This check remains BLOCKED until authorized.
- New skills and dependencies require evidence review, not automatic acceptance. No agent runtime installation is performed by a GitHub workflow.

Official sources:
https://github.com/snyk/agent-scan
https://github.com/cisco-ai-defense/skill-scanner
https://docs.socket.dev/docs/socket-firewall-free
https://github.com/DataDog/guarddog

CI evidence: consult the NOVA Security workflow job logs. A queued run is not a pass; skipped, unavailable and findings are distinct. Public logs must contain only public project material.

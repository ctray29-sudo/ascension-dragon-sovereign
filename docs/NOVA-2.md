# Nova 2.0 planning lab

Run `node --test nova/mock.test.mjs`. Serve only the mock with
`python3 -m http.server 8000 --bind 127.0.0.1 --directory nova`.
Visit http://127.0.0.1:8000 and try these independent lines.

    Review game code
    Urgent publish game
    Check demo market risk
    Optional internship checklist

## What runs

Four browser Web Workers can execute concurrently. Actual CPU overlap depends on the browser.
Each runs a deterministic keyword router and checklist generator. The first matching domain
wins, so split mixed requests. High priority runs first, preserving ties. Up to 12 tasks,
500 characters each, five seconds per worker attempt and one retry bound the workload.
A failed item leaves the others running. The progress bar counts processed lines, including
failures. It measures planning only. The report includes per-line attempts and approvals.

The main thread validates exact message fields, approval flags, zero external actions,
priority, hold status, role and checklist against a separate token-based policy.
It shares only the frozen checklist text with workers. Update both vocabularies
and acceptance fixtures when adding roles. Verification checks plan consistency only.
The tests exercise all eight roles, malformed outputs, worker failures and checkpoint limits.
The batch adapter accepts a local planning function for tests. No AI inference, remote tools,
credentials, purchases, trades, deployments or approval bypass are available. Keyword holds
are illustrative. Every external action is disabled even if a sensitive phrase goes undetected.

Each of three project slots stores the last ten dated outcome counts in localStorage.
Open “Resume latest checklist” to continue reviewing the most recent finished batch.
Each new batch replaces the previous checklist on completion. Only ordinal, role, status
and reviewed-step count persist alongside history. Held and failed items cannot advance.
These marks record manual review, never approval or proof of execution. Storage is
untrusted and editable. Malformed checkpoints are ignored. Clear history removes the selected slot. Task text and attempt logs stay in the current page.
Use a dedicated origin and fictional data. Storage is shared across that origin and can be
cleared by the browser. Existing ChatGPT automations remain independent.

## Local Markdown export

Open “Resume latest checklist” and select “Download counts only (.md)” to save
`nova-progress.md` for any Markdown reader. The selected project's latest checklist
supplies planned, held and failed totals. Only planned tasks contribute review steps.
The export excludes prompts, names, roles, dates, history and individual task details.
It runs in the browser without plugins or uploads. Clearing history leaves downloaded files intact.
A missing or malformed checklist cannot be exported.

## Framework decision

Design comparison only. No SDK was installed or benchmarked.

| Option | Fit | Cost and tradeoff |
|---|---|---|
| Native workers | Current free local demo and regression fixtures | No service bill. Handwritten routing and no durable job queue |
| [OpenAI Agents SDK for JS](https://github.com/openai/openai-agents-js) | Preferred first private AI pilot for typed tools, handoffs and tracing | Requires server integration, trace privacy review and separately approved model budget |
| [LangGraph JS](https://github.com/langchain-ai/langgraphjs) | Long-running workflows needing explicit branches, checkpoints and resumable approvals | Additional persistence and graph operations. Model and hosting costs depend on configuration |

## Private pilot prerequisites

1. Isolate an authenticated private server from public game hosting. Pin and review dependencies.
   Keep credentials in a server secret manager. Disable outbound tracing until reviewed.
2. Store project-scoped checkpoints and redacted audit records with access controls and expiry.
   Apply queue limits, cancellation, per-run token and spend ceilings, and idempotency keys.
3. Start with allowlisted read-only tools. Treat retrieved content as untrusted. Require a
   separate verifier to check evidence against acceptance criteria before marking work done.
4. Deny writes by default. Bind any human approval to an exact action, target, cost and expiry.
   Never provide live trading tools. Keep paid calls off pending budget approval.
5. Validate in private staging with mock credentials, outage and replay tests, rollback and
   an explicit production release decision. No private service is currently deployed.

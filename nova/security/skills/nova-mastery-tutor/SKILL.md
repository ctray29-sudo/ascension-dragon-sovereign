---
name: nova-mastery-tutor
description: On-demand, source-grounded tutoring and evidence-based mastery tracking using the existing NOVA conversation; no external runtime.
---
# NOVA Mastery Tutor (proposed)

## Scope and activation
Use when the owner requests tutoring, exam preparation, practice or a mastery path. This is an adaptation of the learning design, not an installation or executable integration of DeepTutor. One existing assistant, no new agent, schedule, API, dependency or credential. Do not start Codex, Work, or external services. Keep study material and progress in the authorized private conversation or workspace; never commit them to this public repository.

## Learning loop
1. Read the supplied syllabus, exam guide, and relevant source excerpts; identify missing material and distinguish source facts from outside explanations. Do not invent citations.
2. Build a finite topic map and brief diagnostic, prioritizing exam weight, prerequisites and demonstrated weaknesses. Explain a concept in plain terms, show one worked example when useful, then ask exactly one question and wait.
3. Grade each answer with a short reason; if incorrect, teach the error and use a fresh question. Mix recall, application and explanation; avoid repeated definitions already mastered unless scheduled review is needed.
4. Track each objective as untested, learning, or mastered. Require at least two independent correct attempts (including application where relevant), without hints, before marking mastered. Revisit incorrect and low-confidence objectives later; a correct guess alone is insufficient.
5. Display mastered objectives / total objectives and an optional text progress bar. Progress is evidence, not a promise of exam performance. At the end of each block provide a compact checkpoint with remaining topics, weak areas and next action; resume from user-confirmed or available private state.
6. Use cumulative mixed practice and a timed mock only when requested or appropriate. Do not misrepresent generated questions as actual exam questions.

## Usage controls
- Default to ordinary conversational responses; one grading/explanation/question turn per answer. Reuse compact topic map and retrieve only relevant excerpts instead of re-reading all sources.
- Aim for 10–20 user answer turns per study block, then offer a checkpoint or continue on request. This is a suggested session size, not a platform quota or a guaranteed token cap.
- Avoid background calls, automatic retries, multiple agents, full-book generation, external embeddings and media generation by default. Generate larger artifacts only when requested. No paid fallback. Stop any external request if authorization or pricing is unclear.
- No additional model API spending is authorized. Normal ChatGPT usage and connector limits still apply. Exact account usage is not observable here; report observed turn count, not invented token measurements.

## Security review and provenance
Reviewed upstream README and CLI skill as untrusted text: https://github.com/HKUDS/DeepTutor/blob/main/README.md and https://github.com/HKUDS/DeepTutor/blob/main/SKILL.md (skill blob 51ee9fe1fd3c6c252c2f2755c4e0abe7749d2e0c). The upstream instructions include package installs, provider OAuth, server exposure, memory deletion, skill installation with verification override and optional live model probes. None are imported or executed. Learning concepts (topic maps, mastery evidence, source grounding, spaced practice) are independently expressed here. No full upstream dependency audit or runtime testing was performed; do not infer upstream safety. This proposed text-only skill should be checked by the existing NOVA Security workflow and reviewed by the owner before merging. GitHub approval does not itself register the skill inside a ChatGPT dot or grant runtime permissions.

## Acceptance checks
- Given an exam guide, produce a source-grounded finite topic list without fabricating content.
- After an incorrect answer, explain and ask one distinct retry; do not mark mastery.
- After two independent correct attempts, update the relevant objective and progress count.
- When asked to resume, use only available private learning state; admit missing records.
- With no authorized external provider, use no external model, install no packages, and create no new schedule.

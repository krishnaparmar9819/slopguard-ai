# Model selection record

- Development model identity: **Not Recorded** for historical turns. The system instructions identify the assistant as Codex based on GPT-6 in the available record, but this does not prove a per-turn model selection.
- Reasoning effort: **Not Recorded**.
- Application model: `gpt-4o-mini`, temperature `0.2`, JSON object response format, as implemented in `app/api/audit/route.ts`.
- The application model and development model are separate facts. No paid live OpenAI call was recorded during development verification.

## Reusable session template

```text
Date/time and timezone:
Task:
Model and exact version:
Reasoning setting:
Files changed:
Commands run and results:
Known limitations:
Evidence paths:
```
## Stage 05 update

Exact historical model, effort and selection rationale remain Not Recorded. The runtime API configuration is separate from development model evidence.

## Final review

The final work used Codex as a single agent. Exact user-selected model variant, historical selection reasons and effort levels remain Not Recorded. Compiler review addressed cross-file semantics, while deterministic fixtures verified concrete expectations. The SDK path used mocked responses only.

## Ultimate review · 23 December 2026

Task | Model actually used | Reasoning effort | Selection rationale | Result | Evidence
---|---|---|---|---|---
Historical sessions | Not Recorded | Not Recorded | Not Recorded | Historical results retained | Git and MODEL_USAGE_LOG.md
Current analysis and implementation | Codex based on GPT-6, exact variant Not Recorded | Not Recorded | Available coding session, no explicit model switch recorded | Structural rules and compiler reuse | a8a36fc
Evaluation and release | Same Codex session | Not Recorded | Same implementation context, no external validation claim | Paired data and automation | ae0fee4, eb8656e
Optional API | Live model NOT RUN | Not Recorded | gpt-4o-mini configured for structured drafts | Mock responses only | app/api/audit/route.ts and tests/master.ts


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

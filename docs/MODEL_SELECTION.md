# Codex model and effort evidence

Local Codex JSONL session files contain turn context records for the SlopGuard workspace. Only model, effort and timestamps are summarized here.

| Recorded model | Recorded effort | Evidence |
|---|---|---|
| `gpt-6.3-astra` | `low`, `high` | Both occur in workspace turn metadata. On Dec 23, 2026 at 19:45:54 IST, approximately 19:46, the record shows effort `low` at 14:15:54.067 UTC. |
| `gpt-6.1-sol` | `low` | A Dec 23, 2026 workspace turn at 07:49:27.231 UTC records this pair. |
| `codex-auto-review` | `low` | Workspace records identify this review model separately from implementation work. |

Earlier settings, turn-to-commit attribution and selection rationale remain **Not Recorded** wherever no matching evidence exists. Raw sessions remain private.

## Application runtime

The optional AI audit uses `gpt-4o-mini` at temperature 0.2 with JSON object output in `app/api/audit/route.ts`. This runtime setting is separate from Codex development and review. Paid live verification is **Not Recorded**.

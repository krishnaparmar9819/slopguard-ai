# Architecture

```text
Header ─┐
Editor ─┼─> app/page.tsx ──POST /api/audit──> Route Handler
Results┘                              ├─ preset reports
                                      ├─ deterministic parser scanner
                                      └─ optional OpenAI gpt-4o-mini
types/audit.ts and lib/samples.ts provide shared contracts and fixtures.
```

The API accepts code, language, optional API key, and demo mode. It returns an `AuditResult` containing score, grade, metrics, issues, and refactored code. Keys entered in the browser remain in React state.
## Stage 05 update

Live server analysis supersedes preset reports. Virtual project files feed TypeScript and Lezer. Optional AI requires BYOK. Candidates receive a separate static scan.

## Final review

The original preset diagram above is historical. Examples now populate the editor. The route analyzes supplied code, using Lezer and an isolated TypeScript host. It compares active findings and dependent diagnostics before permitting review. Static mode uses no credential. AI uses the supplied key only. Browser extraction limits and server request bounds are distinct.

## Excellence review

The compiler host reads only installed TypeScript standard declarations and supplied flat files. Structural checks use binding symbols for direct state setters and exact token sequences for duplicate bodies. React types outside the supplied project remain unverified. TS2339 and TS2551 share a semantic category. Local import status is scoped to that declaration. ZIP metadata is separate from actual installed dependencies. Python uses Lezer literal hints without an interpreter, imports, arbitrary configuration or a subprocess. Full Python typing is unsupported. Neither Pyright nor mypy was available on PATH and this host has no isolated checker service.

Original analysis generates a draft and at most one distinct local alternative. Each changed draft is checked again without recursively generating further rewrites. Findings match by rule and title with multiplicity. The latest checked revision needs measured resolution, no new findings and human acknowledgment. Static checks cannot prove behavior. AI retries require a user key and a confirmation per request. Retries send redacted active source and compact rule identifiers. Three retries per active revision are enforced in the UI. The server validates ordinals but does not maintain a durable user quota. A separate manual audit is possible. Application always uses static re-audit. The client aborts superseded work and uses a 30-second request timeout. The SDK timeout is 20 seconds. Synchronous compiler CPU has no hard preemption. No source cache is shared across requests.

## Competition review · 23 December 2026

The virtual compiler host admits flat in-memory uploads plus installed libraries through lib/analysis/trusted.ts. Only trusted declarations persist across requests. The UI still submits project context serially for each target to keep dependent checks and cancellation boundaries separate. Each candidate is analyzed again. Only independently regenerated local edits can become eligible. Tokens distinguish comment changes. This conservative gate can reject equivalent edits. Lezer and bounded hints cover Python. No subprocess consumes uploads.

## Ultimate review · 23 December 2026

This supersedes the earlier serial upload path. One static batch carries the active file and remaining sources once. verifyProject shares a TypeScript program only across original files in that request. Candidate checks create isolated programs. The service bounds request bytes, file counts, text size and approximate nesting (180). The conservative depth counter includes strings. The 20-second batch deadline is cooperative between files. Cancellation cannot preempt an individual synchronous compiler call. No general process isolation. ZIP handling remains in the browser.

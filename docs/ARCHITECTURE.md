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

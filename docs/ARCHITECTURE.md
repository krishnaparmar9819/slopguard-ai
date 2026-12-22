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

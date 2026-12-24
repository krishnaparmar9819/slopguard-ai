# Master review | 23 December 2026

Base 4da36de on qa/master-review includes earlier uncommitted work. Frozen hashes identify actual bytes. Codex implemented the changes and authored the matrix. Historical settings and effort are Not Recorded for this run in repository logs.

| Priority | File | Cause and action | Residual risk |
|---|---|---|---|
| High | app/api/audit/route.ts | Normal requests skipped concurrency and rate limits. Apply both across modes and reject pre-cancelled work. | Shared quota, no hard CPU deadline |
| High | lib/privacy.ts | Escapes truncated masking. Cover quoted escapes, temporary AWS IDs and bracket keys. Allow ordinary lib.ts. | Masking remains best effort |
| High | lib/analysis/compiler.ts and engine.ts | Mark Flow pragma unsupported and block edits. Resolve virtual directories. | Unmarked dialects and absent dependencies |
| Medium | scanner.ts | Restrict interpolation markers to templates and recognize documented optional catch paths. | Intent comments can be wrong |
| Medium | AuditResultsPane.tsx | Hide the grade for zero in the score card and explain limited confidence. | API retains legacy grades |
| High | review.ts | Python binding checks require imports. Add alias-aware resolution in future. | Full typing unsupported |

## Measurements

The earlier 50-file review scored 54.55% F1 on 12 retrospective checks. This separate synthetic matrix measures the named rule only. Other warnings are recorded separately. Eight pairs per language in eight wrappers yield correlated samples, including one JSX wrapper per React pair. Population confidence intervals would be misleading. No blind adjudication.

| Language | TP | FP | TN | FN | F1 |
|---|---:|---:|---:|---:|---:|
| typescript | 64 | 0 | 64 | 0 | 100.00% |
| javascript | 64 | 0 | 64 | 0 | 100.00% |
| react | 64 | 0 | 64 | 0 | 100.00% |
| python | 32 | 0 | 64 | 32 | 66.67% |

Precision 100% on 224 hits, recall 87.5%, specificity 100%, accuracy 93.75%, F1 93.33%, FPR 0%, FNR 12.5%. Median 15.45 ms, P95 88.57 ms, peak RSS 561432 KiB. Three Python groups of eight omit required imports. Eight call an unsupported string method. Keep all misses. See matrix-results.json for per-rule results.

Static eligibility 15/24 declaration cases marked safe, 85/94 drafts overall, zero introduced findings. Review labels are unadjudicated. Runtime regression rate unknown. Original cohort unchanged at 5/22, zero introduced. npm test passed including ZIP and mocked responses.

## Reproduce

Extract source, run npm ci, npm test, npx tsc --noEmit, npm run lint -- --max-warnings=0, npm run build and npm start. Use npm run browser separately with Chrome. Static mode sends code to the server. Use controlled examples.

For first-run reproduction use a disposable copy. Restore docs/matrix-scanner.ts.txt to lib/analysis/scanner.ts and docs/matrix-privacy.ts.txt to lib/privacy.ts byte for byte. Run node scripts/matrix.mjs replay.json. The runner checks hashes. Final bracket-secret handling changed after freeze following a development test failure. No paid AI or public release.

~~~mermaid
flowchart LR
 Editor --> API[Bounded API] --> Parser[Lezer and TypeScript] --> Findings --> Candidate --> Recheck[Recheck diagnostics and callers] --> Review[Developer approval] --> Editor
~~~
## QA checkpoint

TypeScript, strict lint, npm test, evaluate, fresh, holdout and latest exited successfully. The 64-case replay scored 28 TP, 32 TN, 0 FP, 4 FN with 4 additional unmatched findings. The 62-case run accepted one draft and matched all six decision controls. Production dependency audit reported zero known advisories. No runtime safety guarantee follows.

## Matrix recall by language

Each bar represents 64 positive checks. Controls are counted separately.

    JavaScript  ################ 64/64
    TypeScript  ################ 64/64
    React mode  ################ 64/64
    Python      ########         32/64

## Demo addendum

Show the Flow unsupported result, then open the strict fix comparison and demonstrate undo. Explain that the matrix repeats patterns across contexts and the 50-repository review is retrospective. Keep all recordings private. Record the build, Chrome result and archive verification before distribution.
Production build and loopback startup passed. Chrome captured 390, 768, 1366, 1440 and 1920 widths and passed layout, apply, undo and restore checks. Replay F1 for 36, 44, 62 and 64 cases respectively was 97.56%, 93.88%, 95.08% and 93.33%.

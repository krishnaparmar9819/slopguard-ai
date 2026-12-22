# First-run record

The 44 expectations in tests/fresh.json were committed at e574595 before first measurement. The runner in tests/fresh.ts and the measured verifier were committed at 828bd4c. This is an internally authored synthetic suite. The author of the checks also knew the design of the fixtures. No independent external evaluation has taken place.

Run npm ci and npm run fresh with Node 24. A positive case needs one designated diagnostic. A negative case fails on any finding. Extra findings on positives do not affect these case counts. The exact comparison preserves the original code. The only semantic equivalence is TS2339 with TS2551, both of which can indicate a missing property. Source and original compiler messages stay intact.

| First run | TP | TN | FP | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exact | 23 | 18 | 0 | 3 | 1.000 | 0.885 | 0.939 |
| Missing-property grouping | 26 | 18 | 0 | 0 | 1.000 | 1.000 | 1.000 |

Cases 20, 21 and 22 expected TS2339 and returned TS2551. Each mismatch stays in the exact score. The semantic result describes these 44 cases only. Runtime behavior has no coverage in this measurement. Candidate typing returned a definite pass or fail in 35/44 cases. Eight Python cases had unsupported typing and one case lacked dependency information. Five of six changed drafts satisfied the static acceptance condition. Review is still mandatory.

Median 16.637 ms. Nearest-rank P95 47.3481 ms. The runner measures synchronous verification per case in a single process, including initialization on the first call. Network and UI latency are excluded. The initial terminal record is preserved privately in the recovery directory. A rerun after later changes is a regression measurement.

## Separate measurements

- npm test preserves 52 development expectations, six extra compiler controls and the 22 historical proposals. Exact development TP 34, TN 18, FP 0, FN 0. Some controls exclude only one named rule. Proposal acceptance stayed 5/22.
- npm run evaluate replays 36 previously examined cases. Original exact F1 0.923. Current TP 20, TN 15, FP 0, FN 1. Precision 1.000, recall 0.952, F1 0.976. Case 19 returns TS2551. Grouping gives 21 TP and 15 TN. Four of five changed drafts passed static checks. Six Python cases lack type verification.
- The user described review changes, but no review archive was available. Codex implemented equivalent render-update and duplicate-body checks. The improved 36-case result is a regression replay after targeted changes.

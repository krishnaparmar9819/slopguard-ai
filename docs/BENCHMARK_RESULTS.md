# Stage 05 measurements

Run `npm test` with the lockfile dependencies. The final local development run of tests/benchmark.ts took 3311 ms for 52 fixtures. The same process then checked API boundaries, presets, grade mapping, removal and type-error rejection, cross-file exports and six separate compiler evaluation controls.

| Expected target | Observed |
|---|---:|
| True positives | 34 |
| True negatives | 18 |
| False positives | 0 |
| False negatives | 0 |
| Precision / recall / F1 | 1.00 / 1.00 / 1.00 |

Each positive requires its designated rule or TS diagnostic. Negative cases reject a named rule (marked !) or all findings when empty. Extra findings outside the designated target do not affect this binary measurement. The six evaluation snippets check presence of any semantic compiler diagnostic (three positive and three negative), all matched on first run. Excluded from the table.

Of 22 changed proposals, 4 (18.2%) passed syntax and types without a blocking verdict. This strict denominator includes unsupported Python type checks and fragmented snippets with unresolved names. No submitted program was executed. Runtime verification rate is unavailable. These small author-curated examples cannot establish general precision, semantic equivalence or production safety.

## Step 06

Same 52 development fixtures in tests/benchmark.ts, 1,763 ms locally. TP 34, TN 18, FP 0, FN 0. Precision, recall and F1 each 1.00 against targeted expectations only. Additional unrelated findings are outside these metrics. Six separate compiler controls passed. No independent corpus measured.

Strict static verification improved from 4/22 (18.2%) to 5/22 (22.7%). One-based fixture review follows.

- 16, 24, 28, 29 passed both runs. 23 introduced a missing process diagnostic. A guarded environment lookup now passes but requires configured runtime credentials.
- Incomplete corrections or missing context blocked 9 (missing parse argument), 14 (duplicated unresolved run), 15 (hook and run), 17 (raw), 21 (x), 22 (node and value), 33 (foo), 34 (conditions and foo).
- Ambiguous semantics blocked 19, 20 and 25. Disabling dynamic evaluation or SQL cannot establish equivalent behavior.
- Unsupported Python type checks limit 26 and 27. Incorrect removal of sole output affects 30 and 31, also Python for 31.
- Verification limits affect 32 and 35. Removing comments alone leaves no executable evidence.

No uploaded code ran. Static acceptance cannot prove behavior.

## Final review

At 7cbaab2, npm test recorded 52 development cases, 34 TP, 18 TN, 0 FP and 0 FN. Target precision, recall and F1 each 1.00. Median 12.71 ms, total 1,575 ms. Six compiler controls passed separately. Strict passes 5/22 original or 5/7 still generated. Three original cases lack typing. See [case analysis](FIX_VERIFICATION_ANALYSIS.md).

Separate internal synthetic evaluation frozen at b3c7c90 and first run after 7cbaab2 via npm run evaluate. 36 cases, TP 18, TN 15, FP 0, FN 3. Precision 1.000, recall 0.857, F1 0.923, median 14.59 ms. Four of five generated drafts met strict static checks. Six Python type checks unsupported. Case 19 returned TS2551 instead of TS2339. Cases 26 and 32 missed render updates and duplicate bodies. No tuning followed. A positive expects the specified rule and ignores other findings. Clean evaluation controls count any finding. Development exclusions check only the named rule. Measurements include local compiler initialization and vary across runs.

## Excellence review

[Frozen first run and methodology](FRESH_EVALUATION_RESULTS.md). Replaying the original 36 cases now gives exact F1 0.976 (20/21 targets), up from 0.923. The new 44-case suite produced exact F1 0.939. The later cfa1902 regression run preserved both confusion matrices. Development median/P95 33.66/147.77 ms, 36-case replay 45.25/147.90 ms and 44-case replay 31.46/89.30 ms on a busy host. Earlier 8309a51 baseline development and replay medians were 39.69 and 18.99 ms. An intermediate run measured 15.09 and 13.97 ms. Workload contention precludes a reliable speedup claim. No HTTP or browser time included.

## Competition review · 23 December 2026

Use [the current comparison](FINAL_BENCHMARK_COMPARISON.md). Earlier results below or above are historical. Development controls and reviewed examples must stay separate from the first internal holdout.


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

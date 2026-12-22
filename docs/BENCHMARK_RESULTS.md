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

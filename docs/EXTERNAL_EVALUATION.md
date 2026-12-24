# Existing labels replay

The original 12 internal checks on nine files were retained. All nine pinned sources matched their stored SHA-256. Evaluation ran statically in memory. No source was executed, no additional repositories were selected and no finding outside the original predicates was reviewed. The runner confirms that those predicates reproduce every prior outcome before calculating new outcomes.

| Measurement | Historical | Replay |
|---|---:|---:|
| TP / FP / TN / FN | 3 / 2 / 4 / 3 | 4 / 1 / 5 / 2 |
| Precision | 60% | 80% |
| Recall | 50% | 66.67% |
| F1 | 54.55% | 72.73% |
| Accuracy | 58.33% | 75% |
| False positive rate | 33.33% | 16.67% |

D06 now identifies the configured signing literal. C02 recognizes an intentional storage fallback. C01 still flags a decorator reference as unused. D04 and D05 remain missed training checks. Four checks have unsupported Python typing. All 12 were scored. These are selected, correlated, retrospective checks known during development. The improvement cannot be attributed solely to this phase. No independent estimate follows.

Run node scripts/phase-evaluation.mjs replay new-output.json. Compare analyzer fingerprints against phase-retrospective.json. A missing or mismatched source remains missing and reduces coverage. The script requires network access for immutable sources. The historical source manifest is external-benchmark-data.json.
The final replay in phase-retrospective-final.json reproduced the same 12 outcomes as the interim snapshot in phase-retrospective.json. The CSV is common to both. Measured change between those two snapshots was zero.

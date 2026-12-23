# Competition benchmark comparison

23 December 2026 · analyzer d5ad600 · internal measurements on synthetic snippets. F1 uses 2TP / (2TP + FP + FN). Each set has distinct targets.

Set | Defects / controls | TP / TN / FP / FN | Precision / Recall / F1 | Evidence
---|---|---|---|---
Development 52 | 34 / 18 | 34 / 18 / 0 / 0 | 1 / 1 / 1 | npm test, targeted assertions including exclusions
Earlier replay 36 | 21 / 15 | 20 / 15 / 0 / 1 | 1 / .952 / .976 | npm run evaluate, exact rule
Prior synthetic 44 | 26 / 18 | 23 / 18 / 0 / 3 | 1 / .885 / .939 | npm run fresh, exact rule
Reviewer baseline 50 at ea1b8c7 | 26 / 24 | 8 / 15 / 9 / 18 | .471 / .308 / .372 | [reconstructed](INDEPENDENT_BASELINE.md)
Reviewer replay 50 | 26 / 24 | 24 / 24 / 0 / 2 | 1 / .923 / .960 | [after tuning](INDEPENDENT_REPLAY_RESULTS.md)
New internal holdout 62 | 32 / 30 | 27 / 20 / 10 / 5 | .730 / .844 / .783 | [first run](FRESH_FINAL_EVALUATION.md), category target

The [separated groups](HOLDOUT_GROUPS.md) correct overlapping label keys without changing any case. TypeScript F1 .857, JavaScript .824, React .556, Python .923. All ten clean flags concerned long lines. Five misses include an unexpected TS2322, two API gaps and two React cases. Six manual proposals are separate. All four risky changes were blocked, both expected approvals were also blocked. Two of fifteen generated changes qualified. Python typing unsupported on 14 of 68. First median 28.06 ms, P95 280.90 ms. No blind external validation of the upgraded version.

Grouping TS2339 and TS2551 recovered one and three targets on the 36 and 44 sets respectively. Original strict acceptance remains 5/22. The 4 contextual variants are separate. Profile with tests/profile.ts before and after cc48f32 on Node 24 measured cold 1621 to 1083 ms, 20 warm median 17.29 to 14.48 ms, P95 38.39 to 24.13 ms, serial three-file review 79.16 to 99.53 ms and RSS 241 to 241 MiB. Single local runs are noisy. Multi-file time increased.

## Ultimate review · 23 December 2026

Superseding replay at a8a36fc. Development 52/52 and six controls passed. Earlier 36 and 44 exact F1 stayed .9756 and .9388. External replay stayed .9600. Internal 62 improved from .7826 to .9508 after tuning, 29 TP, 30 TN, 0 FP, 3 FN. Six draft decisions matched. New 64 paired exact F1 .9333 and semantic .9508 are separate. See LATEST_EVALUATION_REPORT.md.

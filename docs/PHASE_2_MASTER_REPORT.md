# PHASE 2 MASTER REPORT

Phase 2 remains partial. Base 4da36de with uncommitted source. Read PHASE_2_ISSUE_REGISTER.md and PHASE_2_CHANGELOG.md.

The paired internal run moved from TP 224 TN 256 FP 0 FN 32 to TP 232 TN 256 FP 0 FN 24. Precision 100% on this named-rule replay, recall 90.625%, specificity 100%, accuracy 95.3125%, F1 95.08%. Python 40/64, other modes each 64/64. Twenty-four checks lack binding evidence. No population inference from repeated wrappers. See phase2-matrix.csv and PYTHON_MISSES.md.

The 36, 44, 62 and 64 case regression exact F1 values are 97.56%, 93.88%, 95.08% and 95.08%. Semantic 64-case F1 is 96.77%. External 12-check retrospective F1 was 72.73% both on entry and at final replay. See EXTERNAL_EVALUATION.md. Independent validation blocked pending labels.

For reproduction use an isolated source copy. Copy docs/phase2-phase-matrix-freeze.json over docs/matrix-freeze.json only in that disposable copy. Run node scripts/matrix.mjs replay.json. For baseline use the recovery archive and baseline manifest instead. Preserve line endings. The historical results-after file has a different manifest identity from the earlier run and its zero misses did not reproduce. Do not substitute that record.

Read FIX_VERIFICATION_REPORT.md, SECURITY_REVIEW.md, PERFORMANCE_REPORT.md and MEMORY_REPORT.md for limits.
Final workspace npm test, tsc, strict lint, production build and ten Chrome viewports passed. See BROWSER_QA.md. Production startup reported 1.642 s.

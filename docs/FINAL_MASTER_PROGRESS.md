# Competition master checkpoint

Clean main at ea1b8c7, 19 ahead of origin/main (1f35df4). Verified private Git bundle and saved status in Master-20261223-064023 outside source before implementation. No uncommitted work. Public actions and paid API calls excluded. Preserve all original expectations. Pending baseline, reviewer replay, analyzer freeze, separately designed evaluation, browser validation and release.

Node 24 baseline at ea1b8c7. npm test, evaluate and fresh ran. External adapter reproduced 8 TP, 15 TN, 9 FP, 18 FN on the old results and local source. Logging-only fetch scored zero. tests/profile.ts cold 1621.27 ms, 20 warm median 17.29, P95 38.39, three files serial 79.16 ms, RSS 240.97 MiB. See INDEPENDENT_BASELINE.md. Pending compiler, scanner, verification and UI.

Analyzer freeze. Compiler, scanner, score, privacy and draft gate changed. TypeScript, tests/master.ts, original 52 plus six controls and reviewer replay ran. Replay 24 TP, 24 TN, 2 FN, 0 FP after tuning. Strict 5/22. Contextual 3/4. Pending full suite, UI, evaluation, release. Recovery remains the original bundle and this commit.

Pre-holdout regression at cc48f32 caught a false positive on intentional JSON parse fallback. Narrowed the null-handler warning to discarded awaited operations before releasing the holdout. No benchmark expectation changed.

Analyzer frozen d5ad600. External replay identical. Separate reviewer supplied 68 internal rows after freeze. Commit cases and matcher before first measurement. tests/master.ts also covers mocked SDK timeout. Pending holdout and UI.

First measurement at d85ba18 stored in FRESH_FINAL_EVALUATION.md. 27 TP, 20 TN, 10 FP, 5 FN. Group keys React and Python collided across language and target. Keep raw first report and separate group names for the corrected breakdown only. No matcher or engine change. Next validate workspace journeys.

Workspace adds three audited examples, a coverage-aware score display, retry deduplication and grouped measurements. TypeScript, ESLint, npm test, dependency metadata and production build passed. Chrome startup race fixed by waiting for a successful response. First controlled capture passed. Rerunning after penalty bar and mobile adjustments. Preserve original bundle. Next package source, verify clean reproduction and finish materials.

At c5c0304 final UI build passed. Updated lifecycle, attribution, measurement and release guidance. Remote HEAD 1f35df4. No publication. Preparing clean reproduction using the frozen package manifests.

Production Chrome replay passed at c5c0304 across five layouts. Private 1440 × 900 automated clip validated at 133.39 seconds. Updated deck reviewed in 12 previews with package checks and notes. Clean staging ZIP matched ea1cb84 manifests. Offline npm ci installed 361 packages with peer and install-script warnings. Tests, static-only build and scripts/demo-check.mjs passed. Pending final archive checksums and publication decisions.

Final handoff from b0fa282. See COMPETITION_MASTER_FINAL_REPORT.md. Preserve clean staging source, private captures and recovery bundle. The external release manifest records the report commit to avoid a circular reference. Do not publish, deploy, call paid services or submit without the corresponding authorization.

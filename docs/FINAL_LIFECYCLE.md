# Lifecycle evidence

This is a project mapping derived from available instructions and Git history. Exact workshop labels and missing historical settings are Not Recorded. The initial snapshot collects earlier work. It cannot prove per-line authorship. Codex contributions below refer to the recorded engineering sessions. No Copilot contribution is inferred.

| Stage and objective | Work and Codex contribution | Files and commit evidence | Check and limitation |
|---|---|---|---|
|1 Understand the review problem|User specified unsafe AI code patterns. Codex reviewed original scenarios and documented false assurance from deleting behavior.|lib/samples.ts at c2575c2 and docs/FIX_VERIFICATION_ANALYSIS.md at a906915|Three sample API checks passed. No user study.|
|2 Plan measurable checks|Codex preserved original positions and committed evaluation targets before running them.|tests/benchmark.ts and tests/evaluation.ts at b3c7c90|52 development and 36 new cases. Synthetic only.|
|3 Design the verification boundary|Codex separated source analysis, scoring and the candidate check.|lib/analysis at 5f06c91 and 7cbaab2|In-memory checks cover local imports. Third-party typings limited.|
|4 Implement the workspace|Codex added review controls, bounded ZIP intake and change selection.|app/page.tsx and components at fb1395b and 23fb6e1|Chrome exercised ZIP and applying changes. Flat file model.|
|5 Review failure cases|Codex guarded environment lookup and prevented unsafe automatic rewrites.|scanner.ts at a79030b and engine.ts at 7cbaab2|5/22 strict static passes. No runtime proof.|
|6 Test actual journeys|Codex automated Chrome and corrected contrast after inspecting real screenshots.|scripts/browser-smoke.mjs at a940119 and a906915|Production server and five viewport checks passed. Chrome only.|
|7 Prepare release|Codex documented Node deployment and created a reproducible local distribution.|docs/DEPLOYMENT.md at 988a776 and final release manifest|Production startup passed. Hosting awaits approval.|
|8 Automate evidence|Codex extended CI with lock comparisons and evaluation reporting.|.github/workflows/ci.yml at a906915 and scripts/check-installed.mjs at 7cbaab2|Local checks passed. Hosted CI not run for final revision.|

The release manifest identifies the final commit without embedding a self-referential hash. Private captures and Git recovery material stay separate.

## Excellence review

The existing eight-stage mapping is historical. New review and testing evidence includes a frozen internal check set (e574595), structured checks (828bd4c), Chrome journeys and consent (1eb6827), then cross-file and reliability checks (cfa1902). See EXCELLENCE_PROGRESS.md and EXCELLENCE_FINAL_REPORT.md. Public deployment remains unapproved.

# Codex evidence pack

## Verified local history

At the start of this evidence review, local `main` and `qa/master-review` pointed to `1841bcd`. The local `origin/main` tracking ref also pointed there. Public repository visibility and hosted CI are **PENDING**.

| Revision | Git-recorded milestone |
|---|---|
| `4da36de` | Final verification, release reproduction and outstanding public approvals |
| `271a08f` | TypeScript and React format routing and benchmark scripts |
| `1841bcd` | Production QA, the 1,991-case holdout, CPython and documentation |

Earlier local history records compiler debugging (`a79030b`), project intake and change review (`23fb6e1`), Chrome and responsive QA (`a940119`), and bounded declaration resolution (`cc48f32`). [Lifecycle record](FINAL_LIFECYCLE.md) / [Test report](TEST_REPORT.md) / [Fix verification analysis](FIX_VERIFICATION_ANALYSIS.md)

## Codex contribution and model evidence

The project records Codex contributions to compiler analysis, project intake, fix verification, benchmark freezing, and browser QA. Git milestones report work performed. Local JSONL turn context separately verifies model settings. The model record identifies `gpt-6.3-astra`, `gpt-6.1-sol`, and `codex-auto-review`, including the Dec 23 turn around 19:46 IST at low effort. Commit-level model attribution and unlogged rationale remain Not Recorded. The application's optional audit uses `gpt-4o-mini`. [Model and effort evidence](MODEL_SELECTION.md)

## Verified results and capture inventory

| Evaluation | F1 | Accuracy | Coverage |
|---|---:|---:|---:|
| Original 1,991-case syntax holdout with Lezer | 90.63% | 91.71% | 99.35% |
| Same cases replayed with CPython 3.14.8 | 92.31% | 93.07% | 99.35% |

Both evaluations returned 1,978 syntax verdicts. Python accuracy on the 397 Python cases rose from 82.37% to 89.17%. The configuration replay is a separate comparison on the same inputs. These figures do not establish runtime or security accuracy. [Original results](reserve-evaluation-results.json) / [CPython comparison](reserve-cpython-comparison.json) / [Analyzer freeze](final-analyzer-freeze.json)

Local Chrome evidence includes `home.png` (1280 × 740) and `project.png`, `health.png`, `verification.png`, `compare.png`, and `timeline.png` (1440 × 900). These PNG files were checked in private evidence storage. The captures reflect local workflows. No hosted screenshot, hosted CI run or public demo URL was verified.

Private release evidence includes `SlopGuard_Final_Source.zip`, `SlopGuard_Final_Evidence.zip`, `SHA256SUMS.txt` and `RELEASE_MANIFEST.json` under `Final_Submission/20261224T172133Z`. Original captures and session records remain outside Git.

[Competition requirements](COMPETITION_REQUIREMENTS.md) / [Manual submission checklist](COMPETITION_GAP_REPORT.md)

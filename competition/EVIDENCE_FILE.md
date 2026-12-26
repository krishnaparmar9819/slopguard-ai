# SlopGuard AI — Judge-Ready Evidence Pack

## Scope and integrity

This pack summarizes evidence available in the project on **26 December 2026**. The frozen project revision is `8330ef0e71294b85ce984d529ea17cc77f7698c1` (`main`). That commit changes four evidence documents only. A comparison against `1841bcd` shows no changes to `app/`, `components/`, `lib/`, `types/`, `tests/`, or `scripts/`; the analyzer and benchmark inputs were preserved by this final evidence-only commit.

This pack is a new, separate evidence artifact. It does not amend or rewrite Git history. Per-stage model attribution is **Not Recorded** where session logs do not reliably connect model metadata to a specific stage or commit.

## Eight-stage lifecycle map

| Stage | Objective and work evidenced | Codex model / effort for this stage | Git evidence | Verified outcome and limits |
|---|---|---|---|---|
| 1. Understand | Define the code-audit problem and preserve the SlopGuard starting project and user requirements. Evidence includes the problem statement, original project baseline, and review records. | **Not Recorded** at stage level. See the aggregate session metadata below. | `c2575c2` initial SlopGuard baseline; later review context is recorded in `docs/PROBLEM_STATEMENT.md` and `docs/MASTER_REVIEW.md`. | A working baseline and problem statement are present. No user study or external needs assessment is recorded. |
| 2. Plan | Establish evaluation cohorts, preserve original proposal positions, and freeze expectations before the cited measurements. | **Not Recorded** at stage level. | `b3c7c90` original proposal tracking and synthetic expectations; `d85ba18` frozen internal cases; `ae0fee4` frozen paired targets. | Frozen cases and reporting protocols are recorded. These are internal/synthetic cohorts, not broad external validation. |
| 3. Design | Separate compiler-backed analysis, scoring, project context, candidate verification, and review boundaries. | **Not Recorded** at stage level. | `5f06c91` isolated compiler checks and candidate verification; `cc48f32` trusted declarations and diagnostic gating; `a8a36fc` bounded project audits. | TypeScript/JavaScript/React checks use available compiler context. Dependency/type metadata and complete Python typing remain limited; runtime behavior is not proven by static checks. |
| 4. Implement | Build the workspace, multi-file and ZIP intake, findings navigation, correction review, exports, project health, and session history. | **Not Recorded** at stage level. | `fb1395b` workspace verification and project review; `23fb6e1` selectable changes, ZIP projects and lock metadata; `1eb6827` review evidence and project health. | The recorded Chrome workflows cover the implemented controls. Uploads are analyzed statically and are not executed. Project/file limits remain documented. |
| 5. Review and refine | Investigate false positives/misses; use diagnostic evidence and consumer checks to withhold unsafe or regressive fixes. | **Not Recorded** at stage level. | `7cbaab2` consumer checks and unsafe-edit suppression; `d5ad600` parser fallback handling; `cfa1902` improvement gates; `a8a36fc` bounded audit refinements. | The original strict-fix cohort remains **5/22 accepted** in the recorded report; 17 positions remain withheld or blocked. Acceptance was not forced by relaxing checks. |
| 6. Test | Run regression, compiler, lint, production and real Chrome workflow checks; preserve benchmark misses and limitations. | **Not Recorded** at stage level. | `a906915` browser journeys and ZIP intake; `eb8656e` measured coverage and four workspace journeys; `1841bcd` production QA, holdout and CPython comparison. | Historical reports record passing TypeScript, lint, automated tests, production build/startup, and local Chrome smoke checks across five viewport sizes. Results apply to their recorded revisions; this evidence-pack task did not rerun them. |
| 7. Deploy and prepare release | Prepare a reproducible local release and hosting configuration while retaining the approval boundary for public deployment. | **Not Recorded** at stage level. | `bee25bf` production checks and release decisions; `4da36de` verification, reproduction and outstanding approvals; `1841bcd` final QA/release record. | Local runnable and static-only release checks are documented. A live deployment URL and live-host resource behavior are **Not Recorded** in this pack. |
| 8. Automate | Maintain repeatable scripts and CI configuration, and preserve evidence and frozen expectations for future replays. | **Not Recorded** at stage level. | `fb1395b` CI controls; `ae0fee4` reproducible evaluation protocol; `8330ef0` evidence reconciliation. | Workflow and local replay commands are in the repository. Hosted CI status was not re-verified for this pack; confirm the current Actions run before citing it in a submission. |

### Recorded model and effort metadata

Local Codex session metadata records these project-work model/effort values, but does not reliably attribute each value to a lifecycle stage or commit:

| Model ID | Recorded reasoning effort | Attribution note |
|---|---|---|
| `gpt-6.3-astra` | `low`, `high` | Both values occur in project workspace turn metadata. A Dec 23, 2026 turn around 19:46 IST records `low`. |
| `gpt-6.1-sol` | `low` | Recorded in a Dec 23, 2026 workspace turn. |
| `codex-auto-review` | `low` | Recorded for review turns; not treated as implementation attribution. |

Exact stage-to-model mapping and earlier unlogged reasoning settings: **Not Recorded**. Raw session logs remain private and are not reproduced here. The optional application audit model (`gpt-4o-mini`) is a separate runtime setting, not a Codex development model; paid live calls are **Not Run** in the recorded checks.

## Genuine browser evidence

The following PNGs are copied from a private local Chrome QA capture set. They show controlled project fixtures and the local static-analysis workspace; the reviewed images contain no visible credentials, personal email, account data, or private source. Captures are genuine screenshots, not mockups. They are historical QA evidence and are not claimed as a live-host demonstration.

| Capture | What it demonstrates |
|---|---|
| [Home / onboarding](judge-evidence/home.png) | Dark workspace, sample project, language selector and empty-state guidance. |
| [Project review](judge-evidence/project.png) | Multi-file workspace, static verification status and finding overview. |
| [Project health](judge-evidence/health.png) | Bounded project summary and per-file analysis details. |
| [Verification explanation](judge-evidence/verification.png) | Static checks, unresolved behavior status and manual-review rationale. |
| [Before/after comparison](judge-evidence/compare.png) | Original code compared with a proposed revision before application. |
| [Quality timeline](judge-evidence/timeline.png) | Session-local audit history and score transitions. |

Source captures remain in private evidence storage. Only these reviewed copies are included here. The source screenshots show synthetic/local QA examples; they are not customer code or user testimonials.

## Outcomes and supporting records

- **Evaluation:** The frozen syntax holdout and CPython configuration comparison are reported separately in [`docs/CODEX_EVIDENCE_PACK.md`](../docs/CODEX_EVIDENCE_PACK.md), [`docs/reserve-evaluation-results.json`](../docs/reserve-evaluation-results.json), and [`docs/reserve-cpython-comparison.json`](../docs/reserve-cpython-comparison.json). The comparison reuses the same cases and is not a new independent holdout.
- **Engineering checks:** Historical TypeScript, ESLint, test, production build/startup, browser and static-only checks are summarized in [`docs/TEST_REPORT.md`](../docs/TEST_REPORT.md) and [`docs/FINAL_LIFECYCLE.md`](../docs/FINAL_LIFECYCLE.md). This pack does not represent a fresh rerun.
- **Fix verification:** [`docs/FIX_VERIFICATION_ANALYSIS.md`](../docs/FIX_VERIFICATION_ANALYSIS.md) retains the original 22 positions and the recorded accepted/withheld status.
- **Model evidence:** [`docs/MODEL_SELECTION.md`](../docs/MODEL_SELECTION.md) records the source and separation of development versus runtime model settings.
- **Release limits:** [`docs/COMPETITION_GAP_REPORT.md`](../docs/COMPETITION_GAP_REPORT.md) and [`docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) describe remaining manual and hosting checks.

## Privacy and submission gaps

No raw Codex prompts, responses, JSONL session contents, personal author email, credentials, API keys, environment files, or private recordings are included. The screenshots were visually reviewed before copying. Model/session timestamps are summarized only where already evidenced by local metadata.

Before submission, a human should verify the current official form and eligibility rules, decide whether to provide a live demo or the runnable release, verify any hosted CI link, review public Git author metadata and the final public asset list, and submit the competition form personally. No submission receipt is claimed here. A live deployment, narrated demo recording, and external independent validation remain unavailable or unverified in this pack.

## Evidence provenance

- Git revision and scope: local Git history at `8330ef0`; `git diff 1841bcd..8330ef0 -- app components lib types tests scripts` returned no source/test/script changes.
- Model/effort: local Codex JSONL session metadata, summarized without copying private log content.
- Screenshots: local Chrome capture set under private SlopGuard evidence storage, copied after visual privacy review.
- Outcomes: project-local test, benchmark, release and lifecycle records linked above. Historical outcomes are labeled as such; no checks were rerun for this pack.

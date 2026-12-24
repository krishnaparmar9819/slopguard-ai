# Test report

Historical recorded results include zero TypeScript errors, zero ESLint errors, successful production builds, mocked OpenAI error-path tests, three preset checks, 21 scanner rules, 37 regression cases, and apply-flow simulations. The final recorded re-audits returned 9/100 and Grade S for the three prepared presets.

Current-session verification for this setup included Git ownership and identity, ignore-rule probes, a source-file inventory and secret-pattern scan, plus review of project instructions, documentation, scripts, and CI. A fresh application build or test suite was not run.

The timestamped source archive and local Git commits are recorded in the completion report. No public remote was configured or pushed; account, visibility, and file confirmation are still required.
## Stage 05 update

Local npx tsc --noEmit, strict ESLint, npm test and npm run build passed. Production HTTP served the page and four audits. TS2339 scored 24, floating fetch 12 to 0 partial, disabled evaluation 24 to 0 failed and clean control 0. Browser and hosted CI NOT RUN.

## Step 06

PASS on npx tsc --noEmit, npm run lint -- --max-warnings=0, npm test, npm run build and node scripts/browser-smoke.mjs with local Chrome. See STEP_06_FINAL_REPORT.md for scope. CI reviewed, hosted execution NOT RUN.

## Final review

Local PASS for npx tsc --noEmit, zero-warning ESLint, npm test, installed dependency comparisons, production build and startup. npm run evaluate reported three target misses. Mocked AI covered a broken revision and sanitized 429. Live AI NOT RUN. Chrome tested home, empty input, clean and custom audits, JS, TS, React, Python, multiple files, ZIP caller mismatch, filters, selection, rejection, application, re-audit, undo, restore, score details, exports, print PDF generation, history clearing, cancellation, missing-key recovery and mobile tabs. Five viewport sizes ranged from 390 × 844 to 1920 × 1080. Both color preferences passed the heading regression. No physical devices or hosted CI tested.

## Excellence review

Node 24.24.0 passed npx tsc --noEmit, npm run lint -- --max-warnings=0, npm test and npm run build. All 20 direct version checks matched. npm run evaluate and npm run fresh are measurement commands and report misses. Chrome via npm run browser passed two complete runs after scoping a mock alert assertion. Coverage includes empty and valid inputs, four language modes, malformed revision rejection, missing imports, ZIP caller mismatch, suggestions, copy/download, three mocked failures and cap, history export, health navigation, report downloads, PDF generation, re-audit, restore, undo, cancellation and mobile tabs. Screenshots in private ExcellenceQA-1797968707854. No live model, physical-device, other browser or external deployment test. Previous static-only build checks remain historical.

## Competition review · 23 December 2026

Run npx tsc --noEmit, npm run lint -- --max-warnings=0, npm test, node scripts/check-installed.mjs, npm run evaluate, npm run fresh, npm run holdout, npm run build and npm run browser with local Chrome. Tests cover mocked success, malformed output, authentication, 429, timeout, aborted requests, withheld secrets, three retries and invalid revisions. Live AI NOT RUN. After separate authorization only, use the synthetic formatter typo and the clock interval example once each with no private data. Review spending and response validity before any retry.

## Ultimate review · 23 December 2026

Baseline and regression used npm run holdout. Node 24 verified tests/ultimate.ts, npm test, trusted dependency versions, npm run evaluate and npm run fresh separately. No existing expectation changed. npm run latest measured 64 new internal examples with 28 exact hits, 32 TN and 4 misses. npm run holdout retained three category misses. See ULTIMATE_FINAL_REPORT.md for final production and browser status.

## Production evidence at eb8656e

Chrome on production output passed scripts/browser-smoke.mjs after one timeout with concurrent dependency extraction. All 11 choices were loaded. Screenshots and overflow assertions cover 390×844, 768×1024, 1366×768, 1440×900 and 1920×1080. The script includes a corrupt ZIP, empty input, valid ZIP, multi-file selection, diagnostic navigation, manual rejection, retry limits with mocked 429 responses, cancellation, history export, report downloads, PDF creation, keyboard, apply and re-audit. These checks cover selected paths in Chrome. They do not certify all browsers or accessibility compliance.

The packaged application at eb8656e installed 361 packages offline with npm ci. npm printed ESLint peer and esbuild install-script warnings. npm test passed. NEXT_PUBLIC_STATIC_ONLY=1 npm run build and node scripts/demo-check.mjs passed. The static-only test checks a six-file request, no-store, AI and key refusal, origin, media, size and throttling controls. No real API calls.


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

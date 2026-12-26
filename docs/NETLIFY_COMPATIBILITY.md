# Netlify isolated audit compatibility

The frozen main revision remains `8330ef0`. This change is prepared on `fix/netlify-isolated-audit`.

## Diagnosis

A synthetic JavaScript POST to the live `/api/audit` returned 503 with the application's sanitized unavailable message. The homepage returned 200. The request identifier was `01MAS3GFEAVQJQ6DB51TVP4XZF`.

The original local production trace contained 110 files and omitted both `scripts/isolated-audit.mjs` and the `tsx` runtime. The child entry point lives outside Next.js's import graph. `tsx` is already a production dependency in package.json and the lockfile. Installing it in the build workspace does not by itself include it in a traced serverless function.

This establishes a packaging defect in the checked source. The exact live function failure has not been confirmed from private Netlify logs. Authenticated Netlify API/CLI access was unavailable, and browser automation failed to initialize. Do not describe the live outage as resolved before deployment and live verification.

## Compatibility change

The audit route explicitly traces the worker source, local support modules, package/lock metadata, TypeScript libraries, declaration allowlist, tsx, esbuild and the installed platform binary. The child uses absolute worker and loader paths resolved from the deployed application root. No dependency versions changed.

The existing heap limits, two-worker concurrency cap, deadline, cancellation, forced termination, report/source limits and child environment allowlist remain intact. There is no in-process fallback. Server logging emits fixed failure categories only and never raw stderr, submitted source or secrets. Public errors remain sanitized.

## Local validation

- Production static-only build and strict TypeScript passed.
- Zero-warning ESLint passed for the changed configuration, launcher and packaging test.
- Existing tests/isolation.ts passed deadline, cancellation and isolated type-diagnostic assertions.
- Production Route Handler returned 200 for controlled JavaScript, TypeScript, React and Python inputs. The expected TS1109, TS2322 and Python syntax findings appeared.
- Python used Lezer and reported its limited coverage honestly. This local check did not configure CPython.
- The trace-only package test passed all four languages using 863 files totaling 57,370,771 bytes. It resolved the loader and native transform binary entirely from the temporary deployment copy.

`node scripts/check-worker-package.mjs` must run after building. It copies only the audit trace into a fresh temporary directory outside the project, then launches the real memory-bounded IPC worker for four controlled source fixtures. It checks actual parser/compiler diagnostics and removes its temporary directory. It never executes uploaded source. This detects accidental reliance on the full development checkout. The local host is Windows. Linux Netlify packaging and execution still require deployment verification.

## Deployment completion

Use authenticated access to the existing `slopguard-ai` Netlify site. Confirm the current deployment revision and find the captured request in its function logs. Do not print tokens, raw private source or environment secrets. Preserve the site's free-service policy and require no paid AI calls.

Build the fix branch with the existing Next.js Netlify adapter. Inspect the generated function archive for the worker, tsx, esbuild's Linux binary, TypeScript libraries and declaration metadata before publishing. Check source/package placement against the function working directory. Keep public static-only mode and no server-funded AI key. If CPython is unavailable on the function host, retain the reported Lezer limitation.

After authorized publication, POST controlled JavaScript, TypeScript, React and Python audits to the actual public URL. Require 200 plus the expected real diagnostics and recorded parser coverage. Check cancellation, timeout and child-exit categories in server logs if a request fails. Never replace process isolation with execution in the shared request process to avoid a platform failure.

Private Netlify function-log inspection, deployment and post-deployment language checks remain NOT RUN until authenticated access is available. No public deployment or push was performed by this local preparation.

Tracing configuration follows the installed Next.js output-file-tracing documentation at `node_modules/next/dist/docs/app/api-reference/config/next-config-js/output.md`.

## Combined branding verification

Branch `fix/netlify-branded-audit` starts from `branding/geometric-shield` at `88dcb64` and applies the compatibility change as `05d2b75`. Frozen main remains `8330ef0`. No push or deployment was performed.

The first combined production build found an ICO encoding defect from the branding change. The PNG inside favicon.ico used RGB, while Turbopack's ICO decoder requires RGBA. Re-encoding that payload with an opaque alpha channel preserved every displayed pixel. The navbar logo remains byte-identical to the branding branch. The corrected production build and its TypeScript check passed.

Focused zero-warning ESLint, tests/isolation.ts and tests/verification.ts passed. The tests exercised deadlines, cancellation, consumer diagnostics, conservative transforms and mocked AI outcomes. The existing four-language trace-only packaging check passed using 863 files and 57,370,771 bytes in a temporary directory outside the repository. That test deliberately uses the documented Lezer fallback.

The rebuilt production server started in 669 ms. The homepage and logo, PNG icon and ICO favicon returned 200. Eight local static audit requests passed, with clean and invalid fixtures for each language. Clean cases returned zero findings. Invalid cases returned TS1109 for JavaScript, TS2322 for TypeScript and React, and syntax for Python. All requests returned 200. This production-server run configured CPython 3.14.8 and both Python responses confirmed that parser and version. No uploaded source was executed.

No files in lib/analysis, existing tests, benchmarks, package.json or package-lock.json changed. Private Netlify logs and Linux function execution remain unverified. The local packaging defect is corrected, while a live recovery claim requires a later authorized deployment and public endpoint checks.

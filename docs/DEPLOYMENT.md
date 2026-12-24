# Deployment record

## Current competition configuration

The Render Blueprint now targets a Docker web service on the Free plan with automatic deployment disabled. The Dockerfile installs CPython, sets `SLOPGUARD_SYNTAX_PYTHON=/usr/bin/python3`, and requires CPython 3.10 or later before starting Next.js. `NEXT_PUBLIC_STATIC_ONLY=1` applies at build and runtime. The service needs no AI key. [Render Docker configuration](https://render.com/docs/docker)

After an authorized deployment, confirm the startup log reports CPython. Submit the Python snippet `return 1` in Static Analysis and confirm the response reports `pythonParsers.syntax` as `CPython`, the actual `cpythonVersion`, and `verification.syntax` as `FAILED`. The Debian package can provide a different supported version from the benchmark's CPython 3.14.8.

This release has not been applied to a hosted service. The entries below describe earlier proposed configurations.

## Free public demo profile

Use a Render Free web service named slopguard-ai only in a workspace with no payment method, no paid add-ons and sufficient free usage. Stop if the dashboard offers only paid resources. Check current [free limits](https://render.com/docs/free) and [compute plans](https://render.com/docs/compute-plans). Keep automatic deployments off until CI passes. Use Node 24. Set NEXT_PUBLIC_STATIC_ONLY=1 before building and at runtime. Do not configure API keys or import local environment files.

Build with `npm ci && npm run build`. Start with `node --max-old-space-size=320 node_modules/next/dist/bin/next start -H 0.0.0.0 -p $PORT`. Use / for the health check. The heap setting limits V8 old space only. Monitor total memory and CPU. A local run does not predict hosted performance.

Test a separate local build with the same flag using `node scripts/demo-check.mjs` and Chrome. After deployment confirm only Static Analysis appears and repeat the browser audit over HTTPS. Confirm the API refuses AI mode without sending any real credentials. Stop the demo if checks fail or free capacity runs low.

The public demo is anonymous. Only submit public examples. The server accepts JSON, rejects browser requests from other origins, and limits admission to two outstanding audits and a shared burst of 24 with one token restored every two seconds per process. Direct clients can omit Origin. These controls cannot guarantee fair access, isolate hostile compiler workloads or impose a deployment-wide quota. No request-body logging should be enabled. Provider access logs may contain network metadata. For restricted audiences require additional authentication before deployment.

The recorded production build passed and reported static `/` and dynamic `/api/audit` routes. A live deployment URL, hosting account, public repository, and deployment timestamp are Not Recorded.

Local commands are documented in `README.md` and `SUBMISSION_CHECKLIST.md`. Demo mode avoids paid API calls. A public deployment should add access controls and usage limits before setting a server OpenAI key.

## Step 06

For a Render Node Web Service use Node 24, build with `npm ci && npm run build`, and start with `npm start -- -H 0.0.0.0 -p $PORT`. Keep the dynamic API on Node. Leave server API keys unset. Require HTTPS, restrict access, rate-limit requests and disable request-body logging before accepting private code. Test Floating request in static mode and confirm AI mode without a key offers recovery. No hosted deployment performed.

## Final review

Proposed demo name slopguard-ai. Use a [Render free web service](https://render.com/docs/free) only if available within free limits. Free instances can sleep. Decline paid upgrades. A public deployment exposes the homepage and audit endpoint. Configure no account-funded secret. The API caps bodies at 160,000 bytes and six source strings of 20,000 UTF-16 units each. Candidate cap is 24,000 units. ZIP extraction runs in the browser. The compiler reads installed standard declarations and uses CPU and memory per request. Measure concurrency and peak memory on the host, enforce request limits and restrict demo access. No hard process isolation or global rate limiter. Provider capacity unverified. Test static, missing-key fallback and ZIP after approval.

## Competition review · 23 December 2026

render.yaml proposes slopguard-ai on a [free Render web service](https://render.com/docs/free) with Node 24 and NEXT_PUBLIC_STATIC_ONLY=1 at build and runtime. No keys or payment method. Disable auto deployment. [Compute limits](https://render.com/docs/compute-plans) of 512 MB and 0.1 CPU leave little headroom. Cold starts after 15 minutes idle and shared monthly hours can interrupt demos. Local process memory is not a hosted capacity test. Avoid paid upgrades, restrict access and stop on resource pressure. Verify / and POST /api/audit with public fixtures and check AI denial before sharing.

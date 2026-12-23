# SlopGuard AI

**Find the gaps in AI-generated code before you merge it.** SlopGuard AI reviews a snippet for problems such as invented APIs, leaked credentials, missing error handling, and unnecessary abstractions. Each finding includes a line hint, an explanation, and a suggested fix.

## Run locally

Use Node.js 24 or newer with npm. From the project root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Select Static Analysis for server-side checks without a key. Examples populate the editor and run through the same checks as pasted code.

## Verify a change

Load Floating request, run the audit and review Findings. Compare the proposal with the original. Edit the proposal for selective changes and verify it again. Review and apply an eligible revision to re-audit. Undo restores the previous application. See the [three-minute demo](docs/DEMO_SCRIPT.md).

Open up to six flat UTF-8 source files of 20 KB each. Reports cover the active file and omit raw source. Session history stays in memory.

## AI options

AI-Assisted uses a model proposal and static diagnostics. Combined adds model findings. After confirmation, the server blocks suspected sensitive values and sends the active source to OpenAI with your key. Each request can cost money. Application triggers a static re-audit. The server does not supply a key. Redaction is best effort.

Run `npm test` for fixtures and integration checks. See [measured results](docs/BENCHMARK_RESULTS.md) and [limitations](docs/STEP_05_FINAL_REPORT.md).

Remove secrets from snippets before submission. Review and test proposed changes before merging. A low demo score only means the pattern checks found few matches.

## Tech stack

- **Workspace** — Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Lucide React
- **Audit service** — Next.js Route Handler at `POST /api/audit`, the official OpenAI SDK, and local demo rules
- **Shared contracts and examples** — [Audit types](types/audit.ts) and [sample presets](lib/samples.ts)

## Production checks

```sh
npm run lint -- --max-warnings=0
npm run build
npm start
```

Lint runs separately. The production build checks TypeScript, prerenders the workspace, and bundles the audit route. Stop the development server first if it is using port 3000.

## Step 06

Open files / ZIP accepts compact UTF-8 projects with unique source basenames. ZIP limits are 512,000 bytes, 64 entries, 420,000 extracted bytes and six source files. Dependencies compares exact package.json versions against package-lock.json packages metadata. Ranges remain unverified. Select changes by diff block before manual edits, then verify again. See [deployment](docs/DEPLOYMENT.md).

## Final review

## Reproduce the final checks

With Node 24 run npm ci, npx tsc --noEmit, npm run lint -- --max-warnings=0, npm test, npm run evaluate, npm run fresh and node scripts/check-installed.mjs. Run npm run build then npm start for local production. The separate command node scripts/browser-smoke.mjs launches a temporary production instance on port 31927 and requires Chrome.

The 36-case regression replay matches 20/21 targets. A [previous synthetic suite](docs/FRESH_EVALUATION_RESULTS.md) matched 23/26 exact targets and flagged 0/18 clean controls. Strict verification still accepts 5/22 original proposals. [Verification analysis](docs/FIX_VERIFICATION_ANALYSIS.md) · [Lifecycle](docs/FINAL_LIFECYCLE.md) · [Earlier status](docs/EXCELLENCE_FINAL_REPORT.md).

## Review tools

Open Verification to inspect evidence from each attempt. A draft with new findings stays blocked. Test Suggestions provides editable review examples for trusted harnesses. They never run on the server. Project health shows the highest individual score and counts across analyzed files. History stores up to 20 active-file summaries in memory. It estimates changes by rule counts, so identical issues can trade places. Export history as JSON or clear it.

The browser sends all open sources to the app server. Avoid private code and credentials. Hosted demo builds should set NEXT_PUBLIC_STATIC_ONLY=1 for build and runtime. See [deployment limits](docs/DEPLOYMENT.md). For browser checks set CHROMIUM_EXECUTABLE_PATH to a trusted compatible executable when Chrome is unavailable.

## Competition review · 23 December 2026

Start with A · React clock cleanup, B · Label formatter or C · Check a caller. Run Audit, open Compare, then Verification. A score counts detected penalties only. Logging a failed request still leaves a response-policy concern. Human review is mandatory. See [all five measurements](docs/FINAL_BENCHMARK_COMPARISON.md) and the [release report](docs/COMPETITION_MASTER_FINAL_REPORT.md). The internal holdout reached F1 0.783. Run npm run holdout to replay it.

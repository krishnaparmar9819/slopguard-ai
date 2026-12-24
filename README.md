# SlopGuard AI

Check whether a proposed patch fixes the original problem and whether it breaks another supplied file.

A constant return value can remove a compiler error while discarding a customer's name. SlopGuard compares the original, proposed revision and callers. It blocks unverified edits and explains the remaining uncertainty. Developers choose what to apply.

The source release includes a Chrome screenshot of the verification panel under captures/verification.png. Original screenshots and recordings stay outside Git.

## Try it in a minute

Use Node.js 24 with npm. Run these commands in the extracted source folder.

```sh
npm ci
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). Static Analysis needs no API key. Use npm run dev for development. The live deployment awaits approval.

1. Load **A · React clock cleanup** and run an audit. Compare the interval cleanup, open Verification and review the draft before applying. The editor automatically checks the new code. Undo restores the previous version.
2. Load **C · Check a caller**. In Proposed Fixes change the parameter to string and multiply Number(units) by 12. Verify to see the caller error in order.ts.
3. Load **D · Missing pricing policy** to see why missing declarations require developer input.

Use JavaScript, TypeScript, React JSX/TSX or Python. Open up to six flat UTF-8 source files of 20 KB each or a bounded ZIP. Review findings, export reports and use the in-memory history to compare revisions. Press Ctrl+Enter or Cmd+Enter to audit.

## How verification works

```mermaid
flowchart LR
  A[Editor or browser ZIP] --> B[Next.js audit route]
  B --> C[Lezer rules and TypeScript compiler]
  B --> D[Optional AI draft with consent]
  C --> E[Local proposal or manual draft]
  E --> F[Recheck draft and callers]
  D --> F
  F --> G[Developer review or blocked change]
  G --> H[Apply eligible edit and re-audit]
```

A lower Slop Score means fewer detected penalties. Quality estimates start at 100 and subtract category penalties. Higher is better. Missing declarations add no penalty and limit coverage. Repeated issues use diminishing penalties with floors. See [architecture](docs/ARCHITECTURE.md).

## Evidence at a glance

| Set | Result |
|---|---|
| New 64 internal cases | 28 exact hits, 32 clean controls, four misses. F1 0.9333 |
| Earlier 62-case replay | F1 0.7826 before tuning and 0.9508 after |
| Reviewer 50-case replay | Reconstructed F1 0.3721 before tuning and 0.9600 after |
| Original proposed fixes | 5/22 met strict static criteria, 3/4 separate contextual variants |

Codex reproduced failures, added structural rules, implemented request-local compiler reuse and automated Chrome checks. The new internal set uses an analyzer frozen at a8a36fc. These small samples cannot establish universal accuracy. Read the [first run](docs/LATEST_EVALUATION_REPORT.md), [method](docs/BENCHMARK_METHODOLOGY.md), [lifecycle](docs/FINAL_LIFECYCLE.md) and [Codex evidence](docs/CODEX_EVIDENCE_PACK.md).

## Privacy and limits

Static Analysis sends open files to the application server. Uploaded programs never execute. AI-Assisted requests an OpenAI draft for the active file. Combined also includes model findings. Both require your own session key and confirmation. Retries send rule references and may cost money. Sensitive-text checks are best effort. Use public examples and remove secrets first. Keys stay in React state and travel with authorized requests. No server-funded key is required. The proposed public configuration disables AI.

TypeScript checks use selected trusted declarations. Python supports syntax and targeted hints without full type verification. Unknown libraries, indirect callbacks and application-specific behavior require manual review. Suggested tests are unexecuted. A passing static check cannot establish runtime equivalence.

## Repeat the checks

```sh
npx tsc --noEmit
npm run lint -- --max-warnings=0
npm test
node scripts/check-installed.mjs
npm run evaluate
npm run fresh
npm run holdout
npm run latest
npm run build
npm run browser
```

Use local Chrome for the last step. Build separately with NEXT_PUBLIC_STATIC_ONLY=1 at build and runtime for node scripts/demo-check.mjs. See [deployment](docs/DEPLOYMENT.md), [release report](docs/ULTIMATE_FINAL_REPORT.md) and [evidence index](docs/EVIDENCE_INDEX.md).


## December 2026 engineering review

See [the issue register and replay instructions](docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

## Phase 2 review

See [measured results and replay instructions](docs/PHASE_2_MASTER_REPORT.md) and [isolation requirements](docs/DEPLOYMENT_GUIDE.md). A zero penalty now displays Unrated.

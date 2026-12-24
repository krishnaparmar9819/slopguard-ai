# SlopGuard AI

## Final verified results

The original external syntax holdout measured 91.71% accuracy and 90.63% F1 across the 1,978 verdicts returned for 1,991 frozen cases. A separately recorded CPython 3.14.8 configuration comparison on the same cases measured 93.07% accuracy and 92.31% F1. Python accuracy rose from 82.37% to 89.17% across 397 cases. Both runs returned verdicts for 99.35% of the full set.

The local production build and Chrome QA passed. The local production server also returned CPython parser metadata with the static demonstration profile. The Docker deployment configuration is prepared. Hosted deployment and a public demo URL remain unverified.

## One line

Check whether an AI-generated change fixes the reported problem before applying it.

## 50 words

SlopGuard AI checks proposed code changes before developers apply them. It combines compiler diagnostics with deterministic rules, compares revisions across supplied files and explains remaining technical risks. Developers can inspect individual edits, reject broken suggestions and audit again after applying a change. Static analysis works without a paid API key.

## 100 words

A generated fix can silence a warning while breaking a caller or removing required behavior. SlopGuard AI helps developers examine that tradeoff. Its browser workspace accepts snippets and small projects. The server checks syntax, types where supported and common coding mistakes. Developers compare the proposed revision with the original, inspect findings and decide whether to apply eligible changes. The editor automatically audits the result and supports undo. Static analysis requires no API key. Optional AI assistance uses a developer’s own key. The project reports synthetic evaluation results separately and explicitly identifies checks that require further human review or runtime tests.

## Problem

A patch can make a warning disappear by deleting behavior. A changed function can compile on its own and still break a caller. Reviewers need evidence about the actual draft.

## Solution and innovation

SlopGuard brings a compiler and pattern checks into a revision review workspace. Start with JavaScript, TypeScript, React or Python. Open a compact ZIP or individual files. Inspect a line, compare the draft and select change blocks. Manual edits require another check. The verifier compares remaining and new findings, including changed diagnostics in supplied consumers. A rejected draft stays out of the editor. Applying an eligible reviewed draft triggers another audit. Reviewers can inspect a narrower retry, edit suggested tests, view project health and compare audit history. They can undo, restore or export a report.

The distinctive design choice is to measure a suggestion against the original and expose unresolved risks even when the score improves. Developers can use this before opening a pull request and carry the findings into code review.

## Implementation and development

Next.js App Router, React, TypeScript, Tailwind, Lezer and the TypeScript compiler power the workspace. The OpenAI SDK is optional. Static checks run on the server without executing submitted programs. Archive handling happens in the browser.

The project progressed from an audit contract and interactive editor through deterministic rules, compiler integration, review controls, synthetic evaluation, browser testing and local packaging. Codex helped implement the verifier, isolate regressions, run Chrome and record reproducible results. The runtime uses gpt-4o-mini with temperature 0.2 for structured proposals. Historical Codex model selection and reasoning effort are Not Recorded. No live paid tests ran.

## Evidence and limitations

All 52 development expectations and six compiler controls passed. Exact F1 reached 0.976 on 36 regression cases. On the first run of 44 earlier synthetic cases, precision was 1.000, recall 0.885 and F1 0.939. These are targeted checks. Five of 22 original proposals passed strict static review. Human review and runtime tests remain necessary. Python typing, arbitrary nested projects and comprehensive package validation remain unsupported. Next steps include isolated type checking, independent repository evaluations and stronger resource controls.

## Access

Configured repository verified through Git remote branch main at the start of final work. https://github.com/krishnaparmar9819/slopguard-ai

The final changes await publication. Public access to this version is unverified. Live URL is Not Recorded.

Extract SlopGuard_Final_Application.zip, open a terminal in the project root and run the following with Node 24.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000 and choose Static Analysis. Use npm test, npm run evaluate, npm run fresh and npm run holdout to reproduce measurements. See docs/EVIDENCE_INDEX.md, docs/EXCELLENCE_FINAL_REPORT.md and docs/FIX_VERIFICATION_ANALYSIS.md.

## Current competition evidence

An external review reproduced F1 of 0.372 on 50 cases. After targeted changes the same set reached 0.960. A separate internal reviewer supplied 62 new detection cases and six draft checks. Detection precision was 0.730, recall 0.844 and F1 0.783. All four risky drafts were blocked. The two expected approvals were also blocked. These results measure static review on synthetic inputs. No general accuracy guarantee follows.

Try A · React clock cleanup, B · Label formatter and C · Check a caller. See docs/FINAL_BENCHMARK_COMPARISON.md, docs/MODEL_USAGE_LOG.md and docs/COMPETITION_MASTER_FINAL_REPORT.md. Match the local version to the private manifest. No paid AI testing or live deployment is claimed.

# SlopGuard AI

**Tagline** Review the fix before you apply it.

**One line** SlopGuard AI checks whether a proposed edit removes a finding or breaks another supplied file.

## 50 words

SlopGuard AI helps developers review proposed software code changes before applying them. It checks JavaScript, TypeScript, React and Python, explains findings, compares revisions and flags regressions in supplied callers. Developers can inspect changes, reject unsafe proposals, export reports and repeat the audit. Static analysis works without a paid API key.

## 100 words

SlopGuard AI helps developers review proposed software code changes before applying them. It checks JavaScript, TypeScript, React and Python, explains findings, compares revisions and flags regressions in supplied callers. Developers can inspect changes, reject unsafe proposals, export reports and repeat the audit. Static analysis works without a paid API key.

A correction can remove a compiler error while changing what a function returns. SlopGuard compares the draft with the original, keeps unresolved dependencies visible and requires review before applying supported edits. The workspace accepts small projects and ZIP archives. It never executes uploaded programs. Optional AI assistance requires explicit consent.

## 200 words

SlopGuard AI helps developers review proposed software code changes before applying them. It checks JavaScript, TypeScript, React and Python, explains findings, compares revisions and flags regressions in supplied callers. Developers can inspect changes, reject unsafe proposals, export reports and repeat the audit. Static analysis works without a paid API key.

A correction can remove a compiler error while changing what a function returns. SlopGuard compares the draft with the original, keeps unresolved dependencies visible and requires review before applying supported edits. The workspace accepts small projects and ZIP archives. It never executes uploaded programs. Optional AI assistance requires explicit consent.

The project combines a Next.js workspace, TypeScript compiler diagnostics and syntax analysis. A bounded project request shares the original compiler context while proposed edits receive separate checks. Codex helped reproduce reviewer findings, implement corrections, test the browser workflow and prepare evidence. In a new internal evaluation, exact matching found 28 of 32 targets and flagged none of 32 clean controls. Two missed targets produced different compiler codes. Two Python problems went undetected. Full Python typing and general behavioral equivalence remain unsupported. Developers can use the report to guide code review and decide which trusted tests to run before merging changes.

## Problem and practical use

A change can satisfy a compiler by returning a constant or dropping a callback. Developers reviewing generated patches need to see which evidence changed before merging.

## Solution and innovation

SlopGuard combines before-and-after diagnostics, caller checks, manual approval and explicit coverage limits. An order example shows a pricing edit that compiles alone but breaks its caller. An interval example shows a supported cleanup and automatic re-audit.

## Architecture and stack

React, TypeScript and Tailwind run the workspace. A Next.js Node route uses Lezer, the TypeScript compiler and selected trusted declarations. Browser ZIP intake is limited to six supported sources. Optional OpenAI SDK proposals require user consent. The proposed public service disables them.

## Codex and model selection

The developer set acceptance criteria, privacy boundaries and publication decisions. Codex implemented and tested the recorded changes in the available coding session. The session identifies Codex based on GPT-6. Exact variant, reasoning effort and historical settings are Not Recorded. The optional product model is configured as gpt-4o-mini. Only mocks ran.

## Testing evidence and limitations

The 52 development expectations and six compiler controls passed. Five of 22 original proposals met strict static criteria. The earlier reviewed 62-case set went from F1 0.783 to 0.951 after tuning. The new internal 64-case result was precision 1.000 and recall 0.875, exact F1 0.933. These measurements cover small synthetic inputs. Future work includes isolated Python typing, larger projects and external blind validation.

## Access

Configured repository https://github.com/krishnaparmar9819/slopguard-ai. Reviewed changes await authorization to push. Hosted URL Not Recorded. Extract 01_SlopGuard_Final_Source.zip, use Node 24, run npm ci, npm run build and npm start. Open http://localhost:3000.

Evidence starts at docs/EVIDENCE_INDEX.md and docs/ULTIMATE_FINAL_REPORT.md. The local demonstration is in 04_SlopGuard_Demo_Materials.zip as controlled-review.webm. Review the recording before sharing. No submission has been made.


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

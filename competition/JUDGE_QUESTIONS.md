# Judge questions

### 1. Why use this instead of ChatGPT?

It checks the exact draft with deterministic rules and compiler diagnostics against the files supplied.

### 2. What did you personally contribute?

The project brief defines the problem, user journey, safety constraints and acceptance criteria. Describe only decisions and work you personally performed. Individual line authorship is Not Recorded.

### 3. How did Codex help?

Codex implemented checks, replayed proposals, authored tests, inspected screenshots and prepared release evidence.

### 4. Which reasoning settings did you choose?

Historical settings are Not Recorded. The runtime model is separate.

### 5. Why reject a fix?

A compiler error, new broken caller, unsupported check or potential loss of behavior can block it.

### 6. What does the benchmark measure?

Targeted expectations on synthetic snippets and strict static acceptance of changed drafts.

### 7. How do you avoid overstating accuracy?

Publish denominators, misses and scope. Keep development and evaluation results separate.

### 8. What happens without a key?

Static mode works. AI mode offers a switch back to static analysis.

### 9. Where does source go?

The browser sends files to the application server. AI mode sends the active file to OpenAI after consent and best-effort sensitive-data checks. Remove sensitive data first.

### 10. Which languages work?

JavaScript, TypeScript, React JSX or TSX and Python, with different coverage.

### 11. What is unsupported?

Python typing, general runtime equivalence and complete third-party dependency resolution.

### 12. How do you count false positives?

Each clean evaluation case with any finding counts once. Positive cases test one expected rule.

### 13. How does scoring work?

High, medium and low start at 24, 12 and 5 points. Repetitions receive diminishing weight and the total caps at 100.

### 14. How do broken fixes stay out?

The UI requires an eligible checked draft and reviewer acknowledgment. Editing invalidates approval.

### 15. How does it differ from a linter?

The workflow compares original and proposed findings, checks supplied consumers and re-audits after application.

### 16. Where would a developer use it?

Before a pull request, alongside ordinary tests and code review.

### 17. Why only five passes?

Incomplete snippets and ambiguous behavior dominate. The original denominator stays fixed.

### 18. What did the final pass improve?

It removed a new unresolved reference and prevented edits that could erase required output.

### 19. Can an accepted edit still be wrong?

Yes. Catching a rejected request does not define the right recovery policy.

### 20. Does it run uploads?

No. It parses source and uses an in-memory compiler host.

### 21. Can it verify dependencies?

Exact npm manifest and lock metadata can be compared. Installed checks run separately on the trusted local project.

### 22. Why limit ZIP size?

The browser bounds decompression and entry counts. The server also limits source size.

### 23. What did the evaluation miss?

The first 44-case run missed three exact codes. All three returned TS2551 instead of TS2339. The prior 36-case replay now detects the render update and duplicate bodies.

### 24. Are these external results?

No. Expectations were frozen before the run, but the data is internally authored.

### 25. Can I deploy it today?

Local production checks passed. Public access needs approval, resource controls and hosted validation.

### 26. Did you test paid AI?

No. Mocks covered malformed proposals and rate limits. Live AI was not run.

### 27. How can I reproduce the evidence?

Use Node 24, npm ci, npm test, npm run evaluate, npm run fresh, npm run build and node scripts/browser-smoke.mjs with Chrome installed.

### 28. Why did the original reviewer F1 reach only 0.372?

The reconstructed labels counted missed defect categories and clean examples flagged by unrelated checks. Valid imports and broad string rules hurt both coverage and precision.

### 29. What changed afterward?

Codex added trusted declarations, narrower string checks and structural rules. The same 50 cases reached 0.960 after tuning. That figure measures replay.

### 30. What did a fresh review find?

At the historical d5ad600 freeze, on 62 internal detection cases F1 was 0.783. Long lines triggered all ten false positives. React had the weakest language result at 0.556. See docs/HOLDOUT_GROUPS.md.

### 31. Why block a proposal that compiles?

A constant label still type-checks but discards the input. Only edits reproduced by the supported local transformations can qualify. Two expected approvals also failed.

### 32. What happens to missing types?

Missing declaration and unresolved import reports carry zero points and mark coverage incomplete. Standard and selected installed declarations help. The server never installs uploaded packages.

### 33. How are compiler reports distinguished?

The UI distinguishes syntax, missing members, arguments, exports, missing context and unused declarations. TS2339 and TS2551 remain distinct in exact matching.

### 34. Which decisions came from the developer?

The developer specified the product, historical controls, human approval boundary, privacy restrictions and submission goals. Codex implemented and tested the recorded revisions. Historical model effort is Not Recorded.

### 35. Does an AI key change the evidence standard?

No. The server checks candidate code independently. AI requires explicit consent and a user key. Live paid tests were not run.

### 36. What changed after the ten false positives?

All ten were code-width findings. Long executable lines now receive formatting guidance without defect points. A separate wide-comment rule remains.

### 37. Did the old matcher recognize every new rule?

No. TS2322, object-member and conditional-hook fall outside three original target lists. We kept those misses in the 0.951 regression F1.

### 38. What was the new result?

The 64 internal cases yielded 28 exact hits, 32 clean controls, zero false alarms and four misses. Exact F1 was 0.933. A narrowly defined semantic grouping reached 0.951.

### 39. What can a clean file still hide?

Runtime failures, unavailable declarations and unsupported data flow. The Python cases missed an aliased JSON call and an unbound variable.

### 40. Does a higher number always mean better?

Lower Slop Score means fewer detected penalties. Higher category quality means fewer deductions. Neither guarantees correctness.

### 41. How much will hosting cost?

Only the free tier is proposed. It can sleep or hit resource limits. We decline automatic paid upgrades and provide runnable source.

### 42. Did you select a specific reasoning level?

No reliable selection record is available. See docs/MODEL_SELECTION.md. Inferring effort from the difficulty of a task would be misleading.

### 43. How do you keep project reviews efficient?

One request carries up to six files. Original analyses share a request-local program. Changed candidates are compiled separately and checked against callers.

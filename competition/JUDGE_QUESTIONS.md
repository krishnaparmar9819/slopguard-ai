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

The browser sends files to the application server. AI mode also sends redacted active source to OpenAI. Remove sensitive data first.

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

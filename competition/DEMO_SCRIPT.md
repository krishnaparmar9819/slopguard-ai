# Three-minute demonstration

## 00:00

*Show the project title. Keep the application open in Static Analysis.*

AI can generate code in seconds. SlopGuard AI helps developers verify whether the proposed changes actually address the problems they were meant to solve. Imagine a tool suggesting that you delete a log. What if the expression inside it saves an order? Removing that line could remove the save, too.

## 00:20

*Choose JavaScript and clear the editor.*

That’s why SlopGuard treats a suggestion as a draft. It checks the original code, lets you choose edits and then checks the revision. You can follow this whole demonstration without an OpenAI key.

## 00:40

*Type fetch("/api/tasks"); and press Ctrl+Enter. Disclose this is the tested Floating request example. For a genuinely unseen input let a judge supply a non-sensitive alternative and report what actually happens.*

Here’s a request I’ll type into the editor. It asks the server for a list of tasks. Look at what happens if that request rejects. Nothing here catches the rejection or passes it back to a caller. Let’s run the audit and check whether the tool finds that problem.

## 01:10

*Open Findings, click the line, return to Overview and open Score breakdown.*

The finding takes us to the line that raised it. The score breakdown shows the deduction. That number tells us how the rules classify this snippet. It can’t tell us whether the application works. Let’s look at the actual change.

## 01:35

*Open Compare and Proposed Fixes. Toggle one block. Enter const broken = ; and verify.*

The comparison shows a rejection handler. Logging the error might be enough for a prototype. A customer-facing application may need a retry or an error message. Let’s see what happens if I make a mistake while editing.

## 01:55

*Open Verification, reload Floating request and audit. Review the checkbox, apply, show the second audit and undo.*

The syntax check failed. Apply stays disabled. I’ll reload the working example, review the proposed handler and apply it. SlopGuard now audits the revised text automatically. The original finding is gone, and runtime tests still say they haven’t run. I can undo that change.

## 02:20

*Open Benchmark. Load the prepared ZIP, select use.ts and run the audit.*

Our new synthetic evaluation matched twenty-three of twenty-six exact diagnostic targets. Now watch what happens when a caller in one file passes true to a function expecting a number in another. The compiler checks the two files together.

## 02:40

*Show the verification analysis and commit references.*

Codex helped replay failures, add cross-file regression tests and exercise the production build in Chrome. The commit history preserves the work and the test results include the misses.

## 02:55

*Close on the application.*

Try a change yourself and inspect what remains unresolved.
## Final benchmark cue

Use [the final walkthrough](FINAL_DEMO_SCRIPT.md) and the updated HTML deck. Show the original Lezer holdout and the CPython configuration comparison as separate results.

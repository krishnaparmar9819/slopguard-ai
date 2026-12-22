# Three minutes

**00:00** AI can generate code in seconds. SlopGuard AI helps developers verify whether the proposed changes actually address the problems they were meant to solve. Imagine a tool suggesting that you delete a log. What if the expression inside it saves an order? Removing that line could remove the save, too.

**00:20** That’s why SlopGuard treats a suggestion as a draft. It checks the original code, lets you choose edits and then checks the revision. You can follow this whole demonstration without an OpenAI key.

**00:40** Here’s a request I’ll type into the editor. It asks the server for a list of tasks. Look at what happens if that request rejects. Nothing here catches the rejection or passes it back to a caller. Let’s run the audit and check whether the tool finds that problem.

**01:10** The finding takes us to the line that raised it. The score breakdown shows the deduction. That number tells us how the rules classify this snippet. It can’t tell us whether the application works. Let’s look at the actual change.

**01:35** The comparison shows a rejection handler. Logging the error might be enough for a prototype. A customer-facing application may need a retry or an error message. Let’s see what happens if I make a mistake while editing.

**01:55** The syntax check failed. Apply stays disabled. I’ll reload the working example, review the proposed handler and apply it. SlopGuard now audits the revised text automatically. The original finding is gone, and runtime tests still say they haven’t run. I can undo that change.

**02:20** Our new synthetic evaluation matched twenty-three of twenty-six exact diagnostic targets. Now watch what happens when a caller in one file passes true to a function expecting a number in another. The compiler checks the two files together.

**02:40** Codex helped replay failures, add cross-file regression tests and exercise the production build in Chrome. The commit history preserves the work and the test results include the misses.

**02:55** Try a change yourself and inspect what remains unresolved.

# Five minutes

AI can generate code in seconds. SlopGuard AI helps developers verify whether the proposed changes actually address the problems they were meant to solve. Imagine a tool suggesting that you delete a log. What if the expression inside it saves an order? Removing that line could remove the save, too.

A clean report could mean the issue was resolved. It could also mean the code that performed the work disappeared. We need evidence about the exact change the developer plans to use.

That’s why SlopGuard treats a suggestion as a draft. It checks the original code, lets you choose edits and then checks the revision. You can follow this whole demonstration without an OpenAI key.

The browser lets you open a small project. Static analysis sends that source to the application server. AI assistance is optional, uses your own key and can incur charges. Keep secrets and private code out of the demo.

Here’s a request I’ll type into the editor. It asks the server for a list of tasks. Look at what happens if that request rejects. Nothing here catches the rejection or passes it back to a caller. Let’s run the audit and check whether the tool finds that problem.

A rejected network request is different from an HTTP response reporting a failed operation. The proposed handler addresses the first problem. It leaves checking the response status to the developer. That distinction is a good reason to read the explanation.

The finding takes us to the line that raised it. The score breakdown shows the deduction. That number tells us how the rules classify this snippet. It can’t tell us whether the application works. Let’s look at the actual change.

Several types of evidence appear together. A compiler diagnostic can identify a bad argument. A pattern rule might point to a risk that needs context. Both help us decide where to investigate, but they carry different weight.

The comparison shows a rejection handler. Logging the error might be enough for a prototype. A customer-facing application may need a retry or an error message. Let’s see what happens if I make a mistake while editing.

If a proposed change alters an exported function, the verifier compares diagnostics in the supplied callers. That check can catch a regression invisible inside the edited file. It depends on including the relevant files.

The syntax check failed. Apply stays disabled. I’ll reload the working example, review the proposed handler and apply it. SlopGuard now audits the revised text automatically. The original finding is gone, and runtime tests still say they haven’t run. I can undo that change.

The strict benchmark still accepts five of the original twenty-two proposals. Fifteen cases now preserve the input, and two further drafts stay blocked. A missing declaration is a request for more context. Inventing a declaration just to satisfy the compiler would undermine the review.

Our new synthetic evaluation matched twenty-three of twenty-six exact diagnostic targets. Now watch what happens when a caller in one file passes true to a function expecting a number in another. The compiler checks the two files together.

None of eighteen negative controls raised a finding. The three misses produced related missing-property diagnostics. The earlier thirty-six examples now serve as regression checks. These internally written examples tell us where to improve. They say little about performance across unfamiliar production repositories.

Codex helped replay failures, add cross-file regression tests and exercise the production build in Chrome. The commit history preserves the work and the test results include the misses.

One useful discovery came from looking at screenshots. The viewport checks passed, but several labels were dark against navy. Codex corrected the default foreground and added a check under both system themes.

Try a change yourself and inspect what remains unresolved.

A reviewer still decides whether the revised code deserves to ship.

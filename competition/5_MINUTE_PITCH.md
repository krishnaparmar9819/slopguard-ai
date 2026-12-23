# 5 minute pitch

AI can generate code in seconds. But when it proposes a correction, how do we know what changed and whether it actually resolved the original problem?

Start with this React clock. Every second, an interval updates the time. When the component leaves the screen, who stops the timer? SlopGuard found an effect without cleanup. Look at the comparison. The draft keeps the original update, saves the timer handle and clears that handle when the effect ends.

The checks cover syntax and types. They don’t mount the component. I can review this edit and apply it. The new audit no longer finds the missing cleanup. I’d still test mounting and unmounting the clock.

Now look at this label formatter. TypeScript points to a letter in the method name. The proposed change fixes the capitalization. But what if we simply returned the same text every time? The compiler error would disappear. So would the formatter. The verification panel blocks that change because it can’t establish that the calculation survives.

Here’s why project context matters. An order sends a number to a pricing function. Watch what happens when we change the parameter to a string. The compiler reports a new error in the caller. The editor keeps the original. We can export the review before deciding which contract to change.

Let’s paste a new line of code. This one uses a lowercase conversion with the wrong capitalization. It goes through the same compiler as the examples.

Codex helped reproduce an external review, improve the checks and build automated browser tests. The reviewed cases reached F1 of zero point nine six after tuning. A new internal set measured zero point seven eight. Ten clean examples triggered a line length warning.

Those misses and false alarms are part of the evidence. SlopGuard gives developers a way to inspect what changed, what passed and what still needs a test.

Pause on the verification panel. A clean compiler result answers a limited question. It tells us which errors the compiler can still detect given the files and declarations it can see. A library that is unavailable here could be installed in your real project. We report missing information separately. We also avoid running uploaded programs.

Consider the original request example. A rejection handler can log a network failure. An HTTP error can still resolve normally. The revised score keeps that concern visible. For an actual application, decide whether the caller should retry, return a fallback or tell the user.

There’s also a cost to a conservative policy. In six new candidate checks, the tool blocked every risky change. It also blocked two edits expected to qualify. Developers should inspect those decisions. We preserve them in the first-run report.

Finally, open the original verification analysis. Five of twenty-two historical proposals met the static requirements. Supplying declarations helped three out of four additional examples. We report those separately because adding context changes the question.

The next engineering priorities are better React coverage, clearer separation of style from correctness and isolated Python typing. For now the practical use is to review one proposed change before merging it, carry the evidence into a pull request and run trusted tests in your own environment.

# Personal narration

AI can generate code in seconds. But when it proposes a correction, how do we know what changed and whether it actually resolved the original problem?

Start with this React clock. Every second, an interval updates the time. When the component leaves the screen, who stops the timer? SlopGuard found an effect without cleanup. Look at the comparison. The draft keeps the original update, saves the timer handle and clears that handle when the effect ends.

The checks cover syntax and types. They don’t mount the component. I can review this edit and apply it. The new audit no longer finds the missing cleanup. I’d still test mounting and unmounting the clock.

Now look at this label formatter. TypeScript points to a letter in the method name. The proposed change fixes the capitalization. But what if we simply returned the same text every time? The compiler error would disappear. So would the formatter. The verification panel blocks that change because it can’t establish that the calculation survives.

Here’s why project context matters. An order sends a number to a pricing function. Watch what happens when we change the parameter to a string. The compiler reports a new error in the caller. The editor keeps the original. We can export the review before deciding which contract to change.

Let’s paste a new line of code. This one uses a lowercase conversion with the wrong capitalization. It goes through the same compiler as the examples.

Codex helped reproduce an external review, improve the checks and build automated browser tests. The reviewed cases reached F1 of zero point nine six after tuning. A new internal set measured zero point seven eight. Ten clean examples triggered a line length warning.

Those misses and false alarms are part of the evidence. SlopGuard gives developers a way to inspect what changed, what passed and what still needs a test.

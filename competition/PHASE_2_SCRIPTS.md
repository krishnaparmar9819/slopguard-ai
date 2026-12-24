# SlopGuard AI | Phase 2 speaker guide

## Submission description

SlopGuard AI helps developers decide whether to apply a proposed code change. It checks JavaScript, TypeScript, React and Python source, compares diagnostics across revisions and shows which checks remain incomplete. A developer can inspect the diff, reject a draft, approve an eligible revision, run the audit again and undo the change. Static analysis uses the application server and requires no paid AI key. The project includes reproducible benchmarks, a record of rejected proposals and a protocol for external review.

## One minute

AI can generate code in seconds. SlopGuard AI helps developers verify whether the proposed changes actually address the problems they were meant to solve.

Imagine a model fixes a type error by replacing a calculation with a constant. The compiler may be happy. The customer will get the wrong price. SlopGuard gives developers a way to inspect that risk before applying a patch.

It shows the original finding, compares the proposed change and checks the result against the supplied files. When it lacks evidence, it asks for review. Developers control application and can undo it.

In our internal tests, all 24 declaration cases cleared the static checks. Only five of the original 22 broader proposals did. That gap tells us exactly where stronger evidence is needed. Today I will show both outcomes.

## Three minutes with live narration

Allow time for the interface to respond. The actions in brackets are stage directions.

**00:00 to 00:25** [Open the workspace in static mode.]

AI can generate code in seconds. SlopGuard AI helps developers verify whether the proposed changes actually address the problems they were meant to solve. Think of a function that calculates a price. A replacement that always returns zero can still satisfy a number type. We need to inspect what changed.

**00:25 to 00:55** [Choose the fifth built-in example in Load example. Run Audit. Open a finding.]

This example uses controlled source. Static mode sends it to the application server. It requires no paid key. The report connects each finding with a source location and a suggested improvement. I can inspect the original line and decide whether that suggestion fits the intended behavior.

**00:55 to 01:25** [In Proposed Fixes, replace Proposed revision with the invalid example below. Click Verify candidate and open Verification.]

I am deliberately giving the verifier a broken revision. It should fail the syntax check. Notice that the original remains in the editor. I can go back to Proposed Fixes, but Apply to Editor stays disabled. This is a useful outcome because the tool explains why it stopped.

    const broken = ;

**01:25 to 02:00** [Reload the fifth example. Run Audit. Open Verification and Compare. Review the diff before acknowledging the review checkbox.]

Here is a supported change. I can inspect the actual edit, see which findings remain, and check the available compiler evidence. Static checks cannot establish every runtime property. After reviewing this specific change, I can apply it. The editor runs the audit again. Undo apply takes me back to the original.

**02:00 to 02:30** [Open the Phase 2 results alongside the application.]

The internal matrix contains 512 checks. We recovered eight Python misses. Across the matrix, 232 intended findings were detected, 24 were missed and 256 controls stayed negative for their target rule. That gives 95.08 percent F1. Several cases share the same pattern, so this tells us how consistently the rules behave across contexts.

**02:30 to 03:00** [Show the retrospective report, then return to the diff.]

The retrospective sample tells a different story. On twelve selected checks across nine public files, F1 was 72.73 percent both entering and leaving this phase. Independent review is still pending. Codex helped implement the changes, build regression controls and reproduce measurements. The decision I want developers to make is simple. Read the diff, check the evidence and decide whether to apply it.

## Five minutes

Use the three-minute script above with these two additional timed segments. The full running order is opening and first finding from 00:00 to 00:55, architecture from 00:55 to 01:55, the rejection and approval sequence from 01:55 to 03:00, the measurements from 03:00 to 03:30, evaluation limits from 03:30 to 04:30 and the closing from 04:30 to 05:00.

**Architecture insert, one minute** [Show the analysis path and a Python example. Return to the fifth example before continuing.]

Follow a submission from the editor to the Next.js audit route. The server checks the request and analyzes the supplied text. The TypeScript compiler uses a virtual project so it can examine callers when their files are available. Missing project context can limit what the compiler can prove. For Python, structural analysis and binding information help distinguish a method on a known value from the same spelling on an unrelated object.

Imagine a function takes a parameter named after a library. The name by itself cannot establish which implementation will run. A responsible finding needs supporting evidence. When full Python typing is unavailable, the report must say so. SlopGuard does not execute uploaded programs to fill that gap.

**Evaluation insert, one minute** [Open the fix rejection analysis and the independent review protocol.]

We keep the original 22 proposals visible. Five cleared the strict static checks. A separate group of 24 declaration cases all cleared the static checks. Those groups answer different questions. The declaration cases test a narrow transformation. The broader set includes changes whose intent cannot be inferred safely from the available code.

For independent evaluation, a curator needs to document the source, permitted use and label provenance. Reviewers should inspect examples without seeing the predictions. Related examples should stay together, and the test set should be locked before scoring. We have built tools for those steps. The next milestone is to obtain independent adjudication and measure generalization on genuinely unseen examples.

## Demo backup and recording

1. Build with npm run build and start with npm start. Open the local app, leave the API key empty and close unrelated windows. Rehearse the fifth example using scripts/browser-smoke.mjs as the interaction reference.
2. Record only the controlled demo. Keep the original capture private. Review every visible panel and download name before considering distribution.
3. If the server is unavailable, announce that the demonstration is a recorded walkthrough. Show the genuine home, blocked, verification and compare captures in sequence. If a capture is missing, open the corresponding test or report and explain the evidence.
4. If a live result differs from rehearsal, show the actual status. Do not substitute another score. Keep the historical matrix and the Phase 2 replay clearly identified.

## Judge and technical viva questions

| Question | Answer |
|---|---|
| Why use this alongside a chat assistant? | It compares revisions with repeatable checks and lets the developer inspect evidence before applying a change. |
| Why can a valid type check be insufficient? | A constant can satisfy a return type while discarding a required calculation. |
| How do you catch broken callers? | Supply related files so compiler diagnostics can be compared across the project. Omitted callers remain unknown. |
| Does a score of zero prove safety? | No. It means the completed checks assigned no penalty. Coverage and unsupported checks still matter. |
| Why do Python misses remain? | A name without a binding cannot reliably identify a library. Full Python type verification is unavailable. |
| How did you compute F1? | Twice the true positives divided by twice the true positives plus false positives and false negatives. The matrix gives 464 divided by 488. |
| What does zero false positives mean here? | None of the 256 controls triggered the specific rule being evaluated. Other warnings can still occur. |
| Is the retrospective improvement new? | No. Both Phase 2 snapshots measured 72.73 percent F1. The older 54.55 percent result predates this iteration. |
| Why keep rejected proposals? | They expose missing context and make the limits of automatic application measurable. |
| Does a static pass mean the patch was applied? | No. Application requires developer action. Runtime evidence is reported separately. |
| Can the tool run without AI? | Yes. Static mode uses the application server and does not require an AI key. |
| Is uploaded source executed? | The analyzer treats uploaded text as data. Behavioral tests use controlled fixtures. |
| What did Codex contribute? | Implementation, regression cases, benchmark tooling, replay and technical documentation. Human authorship claims should be limited to work the presenter can substantiate. |
| What would you improve next? | Independent adjudication, deeper Python typing and stronger behavioral evidence for narrowly defined edits. |

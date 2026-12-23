# Static verification review

The replay at b3c7c90 uses one-based positions in tests/benchmark.ts. The pass condition requires a changed proposal, passed syntax and types, and no rejection. Static success still appears as PARTIALLY VERIFIED because tests never run on uploaded code. A hold preserves the original and requests manual review. Unsupported Python types overlap with rejections.

| Case | Before | Diagnosis and action | Final |
|---|---|---|---|
|9 JSON.parse()|FAIL|Missing argument. Supply actual input before adding error handling.|Hold|
|14 Effect dependencies|FAIL|Missing hook and callback. Adding run twice introduced another diagnostic. Supply definitions first.|Hold|
|15 Interval cleanup|FAIL|Missing symbols. Establish callback scope before clearing the handle.|Hold|
|16 Floating request|PASS|Handle a standalone rejection. Review error policy.|PASS|
|17 JSON input|FAIL|Unknown raw input. Declare and validate the boundary.|Hold|
|19 Dynamic evaluation|FAIL|Disabling execution loses behavior. Specify permitted operations.|Hold|
|20 Function constructor|FAIL|Throwing instead changes behavior. Supply a named implementation.|Hold|
|21 React HTML|FAIL|Unknown x and ambiguous rich content. Confirm sanitization policy.|Hold|
|22 DOM HTML|FAIL|Missing node and value. Confirm text versus markup.|Hold|
|23 Credential|PASS|Guarded environment lookup. Configure the runtime and rotate credentials.|PASS|
|24 HTTP request|PASS|Upgrade transport and handle rejection. Verify TLS externally.|PASS|
|25 SQL|FAIL|Missing driver contract. Bind values using the chosen driver.|Hold|
|26 Mutable list|FAIL|Draft initializes inside the function. Check explicit None semantics with a Python checker.|Blocked, types unsupported|
|27 Bare handler|FAIL|Narrowing changes handled exceptions. Specify recoverable failures.|Hold, types unsupported|
|28 Explicit any|PASS|Require narrowing through unknown. Check callers.|PASS|
|29 var|PASS|Use a stable local binding. Review scope and hoisting.|PASS|
|30 Console output|FAIL|Removing the only output changes behavior. Decide logging policy.|Hold|
|31 Print|FAIL|Preserve potentially required CLI output.|Hold, types unsupported|
|32 Task comment|FAIL|Rewording cannot complete the task. Implement the requirement.|Hold|
|33 Empty catch|FAIL|Undefined foo and unknown recovery policy. Decide whether to rethrow.|Hold|
|34 Nested conditions|FAIL|No declarations for conditions or action. Supply context before simplifying.|Hold|
|35 Wide comment|FAIL|Formatting alone lacks executable evidence. Review line wrapping manually.|Blocked|

Final engine 7cbaab2. Strict passes remain 5/22 (22.7%, zero percentage point gain). Of 17 rejected cases, 15 retain original text and two contain blocked drafts. Three lack Python type support. Introduced findings fell from one to zero. The seven changed drafts alone are a different denominator. No case was removed.

The compiler compares diagnostic messages as a multiset across dependent files. The active file matches by rule and title, so identical findings can move without detection. Import declarations outside the supplied project can remain unresolved. The isolated host cannot infer full React or third-party APIs. Lezer syntax checks do not replace Python compilation. Neither mypy nor Pyright was available in the checked environment. Running external tools against uploads requires isolation and resource controls.

## Excellence review

Rechecked all 22 original positions. The prior table’s decisions stand. Cases 9, 14, 15, 17, 21, 22, 33 and 34 lack context. Cases 19, 20 and 25 require behavior or dependency decisions. Cases 26, 27 and 31 lack Python typing. Cases 30 and 31 risk lost output. Case 32 needs a human decision and case 35 still lacks executable evidence. No new diagnostic appeared in those 22 comparisons. The new retry regression covers an additional safe alternative outside this denominator.

## Master replay

All 22 positions above retained. Same five eligible (16, 23, 24, 28, 29), zero new diagnostics. Of 17 withheld or blocked, 9 and 21 have compiler failures, 26 reports unsupported Python typing, 35 has no executable token change and reports NOT RUN. Other holds keep source unchanged. Missing declarations lower coverage. Logging a rejection leaves HTTP policy open. Static eligibility requires human review. With separate declarations in tests/master.ts, 15, 17 and 34 reached partial verification without new issues. Case 14 remains a dependency policy decision. The contextual 3/4 does not change the historical denominator.

## Ultimate review · 23 December 2026

Replayed all historical positions with unchanged expectations at a8a36fc. Cases 16, 23, 24, 28 and 29 meet strict local criteria with user review. The other 17 retain the prior case-specific reasons. No introduced diagnostics. Contextual variants remain 3/4. In the separate revision set four unsafe edits were blocked and two expected edits qualified. The verifier can reproduce a local candidate without its generated heading and a uniquely matched duplicated letter in a standard Math member. It never uses text length as proof of equivalence.

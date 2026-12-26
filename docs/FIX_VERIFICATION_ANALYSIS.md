# Static verification review

## Release-gate reconciliation

Historical reports in this document record 5/22 strict acceptance. The current reproducible replay of the unchanged 22 positions is 1/22 on `97bd216` and 1/22 on the feature tree, with 20 withheld proposals, one rejected draft and zero introduced diagnostics in each replay. There were no changed decisions between those two snapshots. The separate new internal safely fixable cohort is 8/8 on the feature tree and 1/8 on `97bd216`. It does not replace the original cohort.

The precise historical measurement conditions and cause of the 5/22 versus 1/22 difference are Not Recorded. Preserve both records and their scopes. Do not relax the verifier to recreate an old count. The following sections retain the earlier evidence and are historical unless explicitly identified as a new measurement.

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

## Strict generator review · 23 December 2026

Baseline 4da36de. The historical 22 positions and acceptance conditions in tests/benchmark.ts are unchanged. The added assertion sums all introduced findings across those positions and requires zero. Deterministic automatic eligibility still requires a real executable change, successful syntax and type checks, a resolved finding and no new problems. Application remains a developer decision.

| Original cohort | Before | After |
|---|---:|---:|
| Eligible | 5/22 (22.73%) | 5/22 (22.73%) |
| Withheld, original retained | 15 | 15 |
| Changed but ineligible | 2 | 2 |
| Introduced findings | 0 | 0 |
| Separate contextual variants | 3/4 | 3/4 |

The requested 16/22 threshold was **not reached**. The gain is zero percentage points. Cases 16, 23, 24, 28 and 29 qualify. Their latest measured scores respectively changed from 28, 24, 40, 12 and 5 to zero. Only the two request cases changed their correction strategy. A zero score counts detected penalties only. Cases 26 and 35 also reached zero draft points but remain blocked.

### All 17 manual decisions

The decision field is `manual-review-required` for every row below. Status and type coverage are reported separately. A missing declaration does not justify inventing an ambient binding. No synthetic imports, dummy business values or compiler suppressions were added to the fixtures.

| ID | Outcome | Exact failure evidence and required action |
|---|---|---|
| 9 | Withheld | TS2554 and unsafe-json. JSON.parse has no input. The caller must supply the document. Catching an error cannot recover the absent value. |
| 14 | Withheld | Two TS2304 reports for useEffect and run. The dependency policy is unknown. Supply bindings and decide when the effect must run. |
| 15 | Withheld | Two TS2304 reports for useEffect and run. Timer cleanup is supported with valid symbols. The separate declared variant qualifies. |
| 17 | Withheld | TS2304 for raw. The parser guard cannot prove that input exists. The declared string variant qualifies. |
| 19 | Withheld | TS2552 and dynamic-eval. No input definition or expression grammar. Replacing execution with a constant would remove behavior. |
| 20 | Withheld | dynamic-function. The string is executable source in global scope. A static substitute needs the intended operation and binding contract. |
| 21 | Withheld | TS2875 for JSX runtime and TS2304 for x, plus react-html. Supply JSX context and decide whether rendering markup is necessary before selecting a sanitizer. |
| 22 | Withheld | TS2552 and TS2304 for the DOM target and payload. Plain text would change markup semantics. Establish content policy first. |
| 25 | Withheld | sql-interpolation. Only a query string is supplied. There is no driver, binding convention or execution site. The generator preserves the string and gives driver-specific binding guidance. |
| 26 | Blocked draft | mutable-default. A typed Optional list with per-call initialization parses successfully. Explicit None behaves differently and no independent Python type checker is available. Types UNSUPPORTED. |
| 27 | Withheld | bare-except and suppressed-error. The operation and recoverable exceptions are unknown. Narrowing, rethrowing or returning a fallback changes observable behavior. Python types UNSUPPORTED. |
| 30 | Withheld | debug-log is the entire program. Removing it deletes the only output. Decide whether a logger or console output is required. |
| 31 | Withheld | debug-print is the only CLI behavior. The literal is an integer, but there is no function to annotate. A typed output boundary is suggested only. Python types UNSUPPORTED. |
| 32 | Withheld | unfinished-comment contains no executable requirement. Rewording it cannot complete the work. |
| 33 | Withheld | TS2304 for foo and empty-catch. The operation is missing. Determine whether failures must propagate or be handled. |
| 34 | Withheld | Four TS2304 reports for a, b, c and foo. Simplification cannot restore missing declarations. The contextual variant qualifies. |
| 35 | Blocked draft | long-line. Reflow changes only a comment. Identical executable tokens mean NOT RUN. It cannot count as a verified behavioral correction. |

### Generator and scoring changes

- A single discarded fetch can use top-level await in an ES module. It checks response.ok and propagates network or HTTP errors. Terminal requests inside async declarations propagate to callers. A supported then chain retains its consumer. Confirm module support, TLS availability and failure policy before applying.
- A supported direct React effect request owns an AbortController, passes its signal, aborts on cleanup and reports non-cancellation failures to the browser. Existing signals and unknown options are left alone. This requires browser support for reportError. Run mount and unmount tests separately.
- SQL binding guidance shows value parameters and, for a recognized simple SQLite call, a concrete statement and parameter tuple. No driver is assumed for a detached query. React credentials remain manual. Generated edits no longer substitute inert expressions for dynamic evaluation or unbound queries.
- Python identity functions can receive Optional collection annotations and a return type. Existing list[str] and list[int] information is retained. Unknown element types use object. The other two original Python statements have no declared function parameters or return types. A suggestion does not establish type safety.
- Measured fetch with only .catch(console.error) went from 12 / S / Security 100 to 16 / A / Security 84. The first response-policy or logging-only finding receives at least 16 points. Repetitions use the existing diminishing weights. Grade cutoffs are unchanged. The security deduction reflects unresolved error exposure and handling policy, not proof of a vulnerability.

### Verified checks

| Command | Result |
|---|---|
| npx tsc --noEmit | PASS, exit 0 |
| npm run lint | PASS, exit 0. Final revision also passed npm run lint -- --max-warnings=0. |
| npm test | PASS, exit 0. 52 development expectations, six compiler controls, project and integration assertions. Original cohort 5/22, introduced 0. |
| npm run build | PASS, exit 0. Production Next.js build and type check completed. |

Across all 52 development positions, changed drafts went from 7 to 8 and accepted drafts from 5 to 6. The additional success is the logging-only request outside the original cohort. All approval checks remain in place. The three added policy checks are scoring, source retention and explicit decision reporting, not alternate approval paths.

Separate replays on the final revision yielded exact F1 0.9756 (36), 0.9388 (44), 0.9508 (62) and 0.9333 (64). Prior inspected examples informed generator tuning for terminal async fetch and preserved then chains. The 62-case replay produced one eligible change from one generated change versus two from three in the prior release. The generator now withholds edits to synchronous functions where propagation would change their signature and ambiguous collection transformations. Six separate draft decisions still matched. These are regression results. No runtime verification of uploads or paid AI requests was performed.


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

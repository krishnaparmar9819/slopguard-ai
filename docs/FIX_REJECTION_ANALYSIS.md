# Phase 2 verification and rejection register

The original benchmark uses one-based positions in tests/benchmark.ts. The replay preserved all 22. Five changed drafts passed the existing static gate, 15 were withheld without a change and two generated drafts were blocked. Introduced findings totaled zero. Baseline and current strict static results both equal 5/22. No runtime acceptance of these 22 was measured. FAILED on unchanged source indicates an existing compiler problem. Original draft text is not recorded for all rows, so the correction column describes the intervention under review.

| Position and original issue | Correction under review | Behavior and evidence required | Final static result and uncertainty |
|---|---|---|---|
| 9 parse without argument | Supply input | Caller must provide actual data | Withheld. TS2554 still present |
| 14 effect reruns | Add dependencies | Bind hook and callback and establish rerun policy | Withheld. Missing names and schedule |
| 15 leaked timer | Return cleanup | Resolve callback and effect lifecycle | Withheld. Unresolved symbols |
| 16 floating fetch | Await and propagate failures | Preserve request and handle HTTP failure | Passed. Module and error policy still require review |
| 17 unguarded JSON | Parse under guard | Resolve raw input and decide invalid data policy | Withheld. Missing declaration |
| 19 eval | Substitute safe operation | Preserve intended expression grammar | Withheld. Undefined input and unknown semantics |
| 20 dynamic constructor | Named implementation | Preserve executable behavior and bindings | Withheld. No specification |
| 21 JSX markup | Sanitize or render text | Resolve JSX and content contract | Withheld. Missing JSX context and payload |
| 22 DOM markup | Render text | Preserve intended markup where required | Withheld. Missing target and input |
| 23 credential | Environment lookup | Preserve access with provisioned secret | Passed. Runtime provisioning untested |
| 24 HTTP | Upgrade to HTTPS and propagate failures | Preserve endpoint and verify transport | Passed. TLS unavailable for static proof |
| 25 interpolated SQL | Bind parameter | Match driver and preserve query consumer | Withheld. No driver or execution site |
| 26 mutable default | Per-call typed list | Check explicit None and callers | Blocked. Python types unsupported |
| 27 bare handler | Narrow exception | Establish recovery behavior | Withheld. Unknown operation and exceptions |
| 28 explicit any | Narrow via unknown | Preserve compatible consumers | Passed within supplied declarations. External callers unavailable |
| 29 function-scoped variable | Stable local const | Preserve binding and value | Passed. Phase 2 minimizes declaration-only rewrites |
| 30 console output | Remove log | Retain observable output | Withheld. Only behavior |
| 31 Python output | Replace print | Preserve CLI behavior | Withheld. Only behavior |
| 32 unfinished task | Complete requirement | Obtain actual specification | Withheld. Rewording cannot implement work |
| 33 swallowed error | Propagate or recover | Resolve operation and failure policy | Withheld. Undefined foo |
| 34 nested branches | Flatten conditions | Resolve predicates and retain effects | Withheld. Four unknown names |
| 35 long comment | Rewrap | Require measurable executable correction | Blocked. Token-equivalent formatting |

## Declaration replay

Run npx tsx tests/phase-fix.ts and npx tsx tests/benchmark.ts. Both passed. The 24 internally labeled safe examples cover eight contexts repeated in three language modes. The nine prior misses were conditional, loop-body and try blocks. The new scanner permits a single initialized, unredeclared binding when every reference is accounted for after initialization inside the block. Captures, dynamic lookup, escaped names, shorthand references and loop headers remain conservative. The additional occurrence check may reject valid code when a name appears inside another word or comment. Declaration-only edits skip the generated header. CRLF input is preserved for uniform line endings.

Historical eligibility was 15/24. Current eligibility was 24/24. The focused test independently checked changed text, passing syntax and type checks, static gate status, resolved findings, no remaining or introduced findings and stable second application. All 24 satisfied those static requirements. This is a tuned replay. One additional developer-controlled JavaScript program covering three blocks produced the expected sequence before and after a checked transformation. No submitted program or model output ran. No automatic or user-approved application rate was measured.

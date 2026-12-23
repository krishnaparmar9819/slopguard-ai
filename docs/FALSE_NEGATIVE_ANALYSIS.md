# Five original target misses

Compare bee25bf to a8a36fc. The frozen tests/holdout.ts mapping still determines the published counts. tests/ultimate.ts checks actual emitted evidence by case.

ID | Target | Cause | Current result | Original matcher
---|---|---|---|---
15 | arguments | Nested object property emits TS2322 outside the arguments list | Keep TS2322, classify within call arguments and advise matching property types | FN
31 | api | JavaScript object literals allow open shapes | object-member reports absent keys on immediate plain literals without spreads | FN
44 | react | Conditional hook invocation untracked | conditional-hook resolves the React import and checks conditional ancestors | FN
45 | react | Any cleanup return was accepted | effect-cleanup compares the symbol and nonzero arithmetic offset | TP
56 | api | Missing Python JSON method check | python-api recommends json.dumps | TP

Category coverage increased without forging TypeScript codes. The three misses remain in the published replay. Scope limitations include aliased Python imports, JavaScript mutation, conditional early returns and indirect timer cleanup. The new evaluation also missed two Python cases and two exact TypeScript diagnostics. See LATEST_EVALUATION_REPORT.md.

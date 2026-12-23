# Style warnings on clean controls

The original matcher counts any issue on a clean input as a false alarm. Each case below was a single compact line over 110 characters. Imports, control flow and API usage were incidental. Width alone is a formatting preference for executable code. The review now displays a non-scoring observation, preserves wide code, and retains the long-line comment rule. Other rules still run. Tests cover long comments and long code separately.

ID | Language | Expected | Context | Original rule | Regression | Final
---|---|---|---|---|---|---
3 | TS | clean | Node promise API | long-line | tests/ultimate.ts #3 | TN
7 | TS | clean | Two built-in imports | long-line | tests/ultimate.ts #7 | TN
22 | JS | clean | Loopback response guard | long-line | tests/ultimate.ts #22 | TN
26 | JS | clean | Returned promise chain | long-line | tests/ultimate.ts #26 | TN
35 | React | clean | Type-only React import | long-line | tests/ultimate.ts #35 | TN
36 | React | clean | Correct timer handle | long-line | tests/ultimate.ts #36 | TN
37 | React | clean | Password field attributes | long-line | tests/ultimate.ts #37 | TN
38 | React | clean | SVG namespace | long-line | tests/ultimate.ts #38 | TN
39 | React | clean | State setter inside event | long-line | tests/ultimate.ts #39 | TN
40 | React | clean | Aliased memo hook | long-line | tests/ultimate.ts #40 | TN

Baseline bee25bf 10/30 false alarms. Replay a8a36fc 0/30 on the same controls. This change targets the distinction between presentation and behavioral evidence. It does not establish absence of false positives elsewhere.

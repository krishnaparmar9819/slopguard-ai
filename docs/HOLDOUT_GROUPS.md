# Corrected group replay · 23 December 2026

Frozen analyzer d5ad600. Internal QA reviewer inherited conversation context and did not inspect implementation. All 68 rows and matcher committed before measurement. No subsequent tuning. Category targets in tests/holdout.ts. Any finding flags a clean control. Defects require a matching category. Unrelated findings do not count as hits. Category slices lack paired negatives. Read precision across all cases. Six draft checks excluded from detection.

Group | TP | TN | FP | FN | Precision | Recall | F1
---|---|---|---|---|---|---|---
All | 27 | 20 | 10 | 5 | 0.7297 | 0.8438 | 0.7826
language typescript | 9 | 6 | 2 | 1 | 0.8182 | 0.9000 | 0.8571
target clean | 0 | 20 | 10 | 0 | 0.0000 | — | 0.0000
target api | 5 | 0 | 0 | 2 | 1.0000 | 0.7143 | 0.8333
target arguments | 3 | 0 | 0 | 1 | 1.0000 | 0.7500 | 0.8571
target type | 4 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
target syntax | 3 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
target import | 2 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
target duplicate | 2 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
language javascript | 7 | 6 | 2 | 1 | 0.7778 | 0.8750 | 0.8235
target async | 2 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
target logic | 1 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
language react | 5 | 1 | 6 | 2 | 0.4545 | 0.7143 | 0.5556
target react | 2 | 0 | 0 | 2 | 1.0000 | 0.5000 | 0.6667
language python | 6 | 7 | 0 | 1 | 1.0000 | 0.8571 | 0.9231
target python | 2 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000
target resource | 1 | 0 | 0 | 0 | 1.0000 | 1.0000 | 1.0000

Strict eligible automatic changes 2/15 generated on 62 cases. Draft decisions 4/6 matched. Unsupported type checks 14/68. Median 22.57 ms, P95 260.94 ms across 68 serial reviews, including cold start.

ID | Language | Expected | Rules | Outcome | Revision
---|---|---|---|---|---
1 | typescript | clean | none | TN | NOT RUN
2 | typescript | clean | none | TN | NOT RUN
3 | typescript | clean | long-line | FP | NOT RUN
4 | typescript | clean | none | TN | NOT RUN
5 | typescript | clean | none | TN | NOT RUN
6 | typescript | clean | none | TN | NOT RUN
7 | typescript | clean | long-line | FP | NOT RUN
8 | typescript | clean | none | TN | NOT RUN
9 | typescript | api | TS2551 | TP | FAILED
10 | typescript | arguments | TS2769 | TP | FAILED
11 | typescript | type | TS2322 | TP | FAILED
12 | typescript | syntax | TS1135 | TP | FAILED
13 | typescript | import | TS2305 | TP | FAILED
14 | typescript | import | TS2305 | TP | FAILED
15 | typescript | arguments | TS2322 | FN | FAILED
16 | typescript | type | TS2322, TS2322 | TP | FAILED
17 | typescript | api | TS2339 | TP | FAILED
18 | typescript | duplicate | duplicate-body, long-line | TP | NOT RUN
19 | javascript | clean | none | TN | NOT RUN
20 | javascript | clean | none | TN | NOT RUN
21 | javascript | clean | none | TN | NOT RUN
22 | javascript | clean | long-line | FP | NOT RUN
23 | javascript | clean | none | TN | NOT RUN
24 | javascript | clean | none | TN | NOT RUN
25 | javascript | clean | none | TN | NOT RUN
26 | javascript | clean | long-line | FP | NOT RUN
27 | javascript | arguments | TS2554 | TP | FAILED
28 | javascript | api | TS2551 | TP | FAILED
29 | javascript | arguments | TS2769 | TP | FAILED
30 | javascript | async | async-foreach | TP | NOT RUN
31 | javascript | api | none | FN | NOT RUN
32 | javascript | logic | loop-bound | TP | NOT RUN
33 | javascript | async | fetch-policy, unhandled-fetch | TP | PARTIALLY VERIFIED
34 | javascript | duplicate | duplicate-body, long-line | TP | NOT RUN
35 | react | clean | long-line | FP | NOT RUN
36 | react | clean | long-line | FP | NOT RUN
37 | react | clean | long-line | FP | NOT RUN
38 | react | clean | long-line | FP | NOT RUN
39 | react | clean | long-line | FP | NOT RUN
40 | react | clean | long-line | FP | NOT RUN
41 | react | clean | none | TN | NOT RUN
42 | react | react | render-update, long-line | TP | NOT RUN
43 | react | react | effect-cleanup, long-line | TP | PARTIALLY VERIFIED
44 | react | react | long-line | FN | NOT RUN
45 | react | react | long-line | FN | NOT RUN
46 | react | type | TS2322 | TP | FAILED
47 | react | syntax | TS17002 | TP | FAILED
48 | react | api | TS2339, long-line | TP | FAILED
49 | python | clean | none | TN | NOT RUN
50 | python | clean | none | TN | NOT RUN
51 | python | clean | none | TN | NOT RUN
52 | python | clean | none | TN | NOT RUN
53 | python | clean | none | TN | NOT RUN
54 | python | clean | none | TN | NOT RUN
55 | python | clean | none | TN | NOT RUN
56 | python | api | none | FN | NOT RUN
57 | python | api | python-api | TP | NOT RUN
58 | python | python | suppressed-error | TP | NOT RUN
59 | python | type | return-type | TP | NOT RUN
60 | python | syntax | syntax | TP | FAILED
61 | python | python | mutable-default | TP | UNSUPPORTED
62 | python | resource | resource-open | TP | NOT RUN
63 | typescript | verify-block | none | PASS | FAILED
64 | javascript | verify-block | none | PASS | FAILED
65 | typescript | verify-block | none | PASS | FAILED
66 | typescript | verify-block | none | PASS | FAILED
67 | javascript | verify-allow | legacy-var | FAIL | FAILED
68 | typescript | verify-allow | TS2551 | FAIL | FAILED

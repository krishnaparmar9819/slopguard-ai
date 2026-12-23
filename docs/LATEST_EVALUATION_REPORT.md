# Internal paired evaluation

23 December 2026. Analyzer frozen at a8a36fc. 32 control and defect pairs. See BENCHMARK_METHODOLOGY.md.

Match | TP | TN | FP | FN | Precision | Recall | F1 | Accuracy | FPR
---|---|---|---|---|---|---|---|---|---
Exact | 28 | 32 | 0 | 4 | 1.0000 | 0.8750 | 0.9333 | 0.9375 | 0.0000
Semantic | 29 | 32 | 0 | 3 | 1.0000 | 0.9063 | 0.9508 | 0.9531 | 0.0000

Median 25.46 ms. P95 143.50 ms. Standard coverage 47/64. Limited 17/64. Additional unmatched findings 4.

ID | Language | Expected | Reported | Exact | Coverage
---|---|---|---|---|---
1 | typescript | clean | none | TN | standard
2 | typescript | TS2551 | TS2551 | TP | standard
3 | typescript | clean | none | TN | standard
4 | typescript | TS2551 | TS2551 | TP | standard
5 | typescript | clean | none | TN | standard
6 | typescript | TS2345 | TS2345 | TP | standard
7 | typescript | clean | none | TN | standard
8 | typescript | TS2322 | TS2322 | TP | standard
9 | typescript | clean | none | TN | standard
10 | typescript | TS2322 | TS2322 | TP | standard
11 | typescript | clean | none | TN | standard
12 | typescript | TS2554 | TS2554 | TP | standard
13 | typescript | clean | none | TN | standard
14 | typescript | TS2305 | TS2305 | TP | standard
15 | typescript | clean | none | TN | standard
16 | typescript | TS18048 | TS18048 | TP | standard
17 | typescript | clean | none | TN | standard
18 | typescript | TS2339 | TS2339 | TP | standard
19 | typescript | clean | none | TN | standard
20 | typescript | unsafe-json | unsafe-json | TP | standard
21 | javascript | clean | none | TN | standard
22 | javascript | timer-string | timer-string | TP | standard
23 | javascript | clean | none | TN | standard
24 | javascript | async-foreach | async-foreach | TP | standard
25 | javascript | clean | none | TN | standard
26 | javascript | unhandled-fetch | fetch-policy, unhandled-fetch | TP | standard
27 | javascript | clean | none | TN | standard
28 | javascript | TS2551 | TS2551 | TP | standard
29 | javascript | clean | none | TN | standard
30 | javascript | object-member | object-member | TP | standard
31 | javascript | clean | none | TN | standard
32 | javascript | empty-catch | empty-catch | TP | standard
33 | javascript | clean | none | TN | standard
34 | javascript | TS1005 | TS1177 | FN | limited
35 | javascript | clean | none | TN | standard
36 | javascript | TS2339 | TS2551 | FN | standard
37 | react | clean | none | TN | standard
38 | react | TS2554 | TS2554, TS2322 | TP | standard
39 | react | clean | none | TN | standard
40 | react | conditional-hook | conditional-hook | TP | standard
41 | react | clean | none | TN | standard
42 | react | effect-cleanup | effect-cleanup | TP | standard
43 | react | clean | none | TN | standard
44 | react | react-html | react-html | TP | standard
45 | react | clean | none | TN | standard
46 | react | render-update | render-update | TP | standard
47 | react | clean | none | TN | standard
48 | react | TS2322 | TS2322 | TP | standard
49 | python | clean | none | TN | limited
50 | python | mutable-default | mutable-default | TP | limited
51 | python | clean | none | TN | limited
52 | python | resource-open | resource-open | TP | limited
53 | python | clean | none | TN | limited
54 | python | python-api | none | FN | limited
55 | python | clean | none | TN | limited
56 | python | return-type | return-type | TP | limited
57 | python | clean | none | TN | limited
58 | python | unawaited-coroutine | unawaited-coroutine | TP | limited
59 | python | clean | none | TN | limited
60 | python | argument-type | argument-type | TP | limited
61 | python | clean | none | TN | limited
62 | python | suppressed-error | suppressed-error | TP | limited
63 | python | clean | none | TN | limited
64 | python | undefined-name | none | FN | limited

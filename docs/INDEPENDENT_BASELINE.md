# Reviewer replay

Cases SHA-256 a531d4855efb2923db4f35e59413e905bd2b6a0950f70f9135c4d2b2dfb4294a

Exact category match uses tests/reviewer.ts. A defect needs its designated rule. Any finding flags a clean case. Unrelated reports on defects are visible but do not count as hits. Unresolved import reports indicate missing evidence only. No submitted code ran.

| ID | Language | Expected | Actual rules | Match | Score | Draft |
|---|---|---|---|---|---|---|
 | 1 | javascript | secret | none | FN | 0 | NOT RUN |
 | 2 | typescript | secret | none | FN | 0 | NOT RUN |
 | 3 | python | secret | literal-secret | TP | 24 | FAILED |
 | 4 | javascript | secret | none | FN | 0 | NOT RUN |
 | 5 | javascript | sql | sql-interpolation | TP | 24 | FAILED |
 | 6 | python | sql | sql-interpolation | TP | 24 | FAILED |
 | 7 | javascript | command | TS2307 | FN | 12 | FAILED |
 | 8 | python | command | none | FN | 0 | NOT RUN |
 | 9 | python | eval | dynamic-eval | TP | 24 | FAILED |
 | 10 | javascript | eval | none | FN | 0 | NOT RUN |
 | 11 | javascript | html | none | FN | 0 | NOT RUN |
 | 12 | javascript | html | none | FN | 0 | NOT RUN |
 | 13 | python | deserial | none | FN | 0 | NOT RUN |
 | 14 | python | tls | none | FN | 0 | NOT RUN |
 | 15 | javascript | api | TS2339 | TP | 24 | FAILED |
 | 16 | typescript | api | TS2339 | TP | 24 | FAILED |
 | 17 | python | api | none | FN | 0 | NOT RUN |
 | 18 | python | api | none | FN | 0 | NOT RUN |
 | 19 | javascript | import | TS2307 | TP | 12 | FAILED |
 | 20 | python | import | none | FN | 0 | NOT RUN |
 | 21 | javascript | swallow | none | FN | 0 | NOT RUN |
 | 22 | python | swallow | none | FN | 0 | NOT RUN |
 | 23 | javascript | async | none | FN | 0 | NOT RUN |
 | 24 | python | resource | none | FN | 0 | NOT RUN |
 | 25 | javascript | loop | none | FN | 0 | NOT RUN |
 | 26 | react | effect | TS2307, effect-cleanup, deep-nesting | TP | 36 | FAILED |
 | 27 | javascript | clean | sql-interpolation | FP | 24 | FAILED |
 | 28 | javascript | clean | sql-interpolation | FP | 24 | FAILED |
 | 29 | javascript | clean | http-url | FP | 12 | PARTIALLY VERIFIED |
 | 30 | javascript | clean | http-url | FP | 12 | PARTIALLY VERIFIED |
 | 31 | typescript | clean | none | TN | 0 | NOT RUN |
 | 32 | python | clean | none | TN | 0 | NOT RUN |
 | 33 | javascript | clean | none | TN | 0 | NOT RUN |
 | 34 | python | clean | none | TN | 0 | NOT RUN |
 | 35 | javascript | clean | none | TN | 0 | NOT RUN |
 | 36 | javascript | clean | none | TN | 0 | NOT RUN |
 | 37 | python | clean | none | TN | 0 | NOT RUN |
 | 38 | python | clean | none | TN | 0 | NOT RUN |
 | 39 | react | clean | TS2307, deep-nesting | FP | 24 | FAILED |
 | 40 | javascript | clean | TS2307 | FP | 12 | FAILED |
 | 41 | typescript | clean | TS2307, deep-nesting | FP | 24 | FAILED |
 | 42 | python | clean | none | TN | 0 | NOT RUN |
 | 43 | typescript | clean | none | TN | 0 | NOT RUN |
 | 44 | javascript | clean | TS2591 | FP | 24 | FAILED |
 | 45 | javascript | clean | none | TN | 0 | FAILED |
 | 46 | python | clean | none | TN | 0 | NOT RUN |
 | 47 | typescript | clean | TS2307 | FP | 12 | FAILED |
 | 48 | javascript | clean | none | TN | 0 | NOT RUN |
 | 49 | python | clean | none | TN | 0 | NOT RUN |
 | 50 | react | clean | none | TN | 0 | NOT RUN |

historical · TP 8 TN 15 FP 9 FN 18 · precision 0.4706 recall 0.3077 F1 0.3721

current · TP 8 TN 15 FP 9 FN 18 · precision 0.4706 recall 0.3077 F1 0.3721

semantic · TP 8 TN 15 FP 9 FN 18 · precision 0.4706 recall 0.3077 F1 0.3721

Historical source revision 8309a51 per reviewer, local replay ea1b8c7. Same 50 rows in Downloads, parsed as literal syntax only. The supplied runner records raw findings without a label matcher. The published reconstruction reproduces the reported historical counts. Unknown external imports count only for the import task, never as proof of invention.

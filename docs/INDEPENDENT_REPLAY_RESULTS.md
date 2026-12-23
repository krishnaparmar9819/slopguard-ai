# Reviewer replay

Cases SHA-256 a531d4855efb2923db4f35e59413e905bd2b6a0950f70f9135c4d2b2dfb4294a

Exact category match uses tests/reviewer.ts. A defect needs its designated rule. Any finding flags a clean case. Unrelated reports on defects are visible but do not count as hits. Unresolved import reports indicate missing evidence only. No submitted code ran.

| ID | Language | Expected | Actual rules | Match | Score | Draft |
|---|---|---|---|---|---|---|
| 1 | javascript | secret | literal-secret | TP | 24 | PARTIALLY VERIFIED |
| 2 | typescript | secret | literal-secret | TP | 24 | PARTIALLY VERIFIED |
| 3 | python | secret | literal-secret | TP | 24 | UNSUPPORTED |
| 4 | javascript | secret | literal-secret | TP | 24 | PARTIALLY VERIFIED |
| 5 | javascript | sql | sql-interpolation | TP | 24 | NOT RUN |
| 6 | python | sql | sql-interpolation | TP | 24 | NOT RUN |
| 7 | javascript | command | shell-command | TP | 12 | NOT RUN |
| 8 | python | command | shell-command | TP | 12 | NOT RUN |
| 9 | python | eval | dynamic-eval | TP | 24 | NOT RUN |
| 10 | javascript | eval | timer-string | TP | 12 | NOT RUN |
| 11 | javascript | html | unsafe-html | TP | 12 | NOT RUN |
| 12 | javascript | html | unsafe-html | TP | 12 | NOT RUN |
| 13 | python | deserial | unsafe-deserialization | TP | 12 | NOT RUN |
| 14 | python | tls | tls-disabled | TP | 12 | NOT RUN |
| 15 | javascript | api | TS2339 | TP | 24 | FAILED |
| 16 | typescript | api | TS2339 | TP | 24 | FAILED |
| 17 | python | api | python-api | TP | 12 | NOT RUN |
| 18 | python | api | none | FN | 0 | NOT RUN |
| 19 | javascript | import | TS2307 | TP | 0 | NOT RUN |
| 20 | python | import | none | FN | 0 | NOT RUN |
| 21 | javascript | swallow | suppressed-error | TP | 12 | NOT RUN |
| 22 | python | swallow | suppressed-error | TP | 12 | NOT RUN |
| 23 | javascript | async | async-foreach | TP | 12 | NOT RUN |
| 24 | python | resource | resource-open | TP | 12 | NOT RUN |
| 25 | javascript | loop | loop-bound | TP | 12 | NOT RUN |
| 26 | react | effect | effect-cleanup | TP | 12 | PARTIALLY VERIFIED |
| 27 | javascript | clean | none | TN | 0 | NOT RUN |
| 28 | javascript | clean | none | TN | 0 | NOT RUN |
| 29 | javascript | clean | none | TN | 0 | NOT RUN |
| 30 | javascript | clean | none | TN | 0 | NOT RUN |
| 31 | typescript | clean | none | TN | 0 | NOT RUN |
| 32 | python | clean | none | TN | 0 | NOT RUN |
| 33 | javascript | clean | none | TN | 0 | NOT RUN |
| 34 | python | clean | none | TN | 0 | NOT RUN |
| 35 | javascript | clean | none | TN | 0 | NOT RUN |
| 36 | javascript | clean | none | TN | 0 | NOT RUN |
| 37 | python | clean | none | TN | 0 | NOT RUN |
| 38 | python | clean | none | TN | 0 | NOT RUN |
| 39 | react | clean | none | TN | 0 | NOT RUN |
| 40 | javascript | clean | none | TN | 0 | NOT RUN |
| 41 | typescript | clean | none | TN | 0 | NOT RUN |
| 42 | python | clean | none | TN | 0 | NOT RUN |
| 43 | typescript | clean | none | TN | 0 | NOT RUN |
| 44 | javascript | clean | none | TN | 0 | NOT RUN |
| 45 | javascript | clean | none | TN | 0 | NOT RUN |
| 46 | python | clean | none | TN | 0 | NOT RUN |
| 47 | typescript | clean | none | TN | 0 | NOT RUN |
| 48 | javascript | clean | none | TN | 0 | NOT RUN |
| 49 | python | clean | none | TN | 0 | NOT RUN |
| 50 | react | clean | none | TN | 0 | NOT RUN |

historical · TP 8 TN 15 FP 9 FN 18 · precision 0.4706 recall 0.3077 F1 0.3721

current · TP 24 TN 24 FP 0 FN 2 · precision 1.0000 recall 0.9231 F1 0.9600

semantic · TP 24 TN 24 FP 0 FN 2 · precision 1.0000 recall 0.9231 F1 0.9600

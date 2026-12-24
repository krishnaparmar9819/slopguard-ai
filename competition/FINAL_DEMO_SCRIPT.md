# Controlled product walkthrough

Use Static Analysis and a clean local session. The silent browser recording uses automated clicks and held frames. Record personal narration separately. Times are cues, not measured chapter boundaries.

| Target | Action | Evidence |
|---|---|---|
| 0:00 | Select A · React clock cleanup. Run Audit and open Findings. | The effect starts a recurring timer. |
| 0:20 | Compare both sources and open Verification. | The draft stores the handle and clears it on cleanup. |
| 0:35 | Review, apply and wait for automatic audit. | The finding disappears. Runtime tests remain unrun. |
| 0:50 | Open B · Label formatter and compare casing. | The compiler suggests toUpperCase. |
| 1:05 | Replace the proposed body with return "FIXED". Verify. | The draft compiles but loses behavior. Apply remains disabled. |
| 1:20 | Load C · Check a caller and inspect Project health. | order.ts calls price with a number. |
| 1:30 | Change units to string and return Number(units) * 12. Verify and export JSON. | The order.ts TS2345 diagnostic blocks application. |
| 1:45 | Clear and paste export const normal = 'sample'.trim().toLowercase(); | Audit a new snippet without any key. |
| 2:00 | Show the two syntax benchmark slides in the updated deck. | Original external holdout first, CPython configuration replay second. |
| 2:15 | Close on Verification. In the narrated cut show docs/FINAL_MASTER_PROGRESS.md and d5ad600. | Explain Codex contributions and remaining human checks. |

The private automated capture shows the application only. The evidence document is a suggested insert for the presenter.

For the benchmark segment, say that the original holdout returned 1,978 syntax verdicts on 1,991 cases, with 91.71% accuracy and 90.63% F1. The same cases replayed with CPython 3.14.8 scored 93.07% accuracy and 92.31% F1. On the 397 Python cases, accuracy rose from 82.37% to 89.17%. The CPython run still had 23 Python false positives and 20 Python false negatives.

Before recording, confirm the demo startup log and report show CPython. In Static Analysis, paste `return 1` as Python and show the syntax finding and parser version. Label a local session as local and cite a hosted URL only after verifying its worker configuration.

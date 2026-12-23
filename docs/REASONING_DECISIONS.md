# Reasoning decisions

These are implementation decisions visible in the recorded work. Hidden model reasoning was not extracted.

- Preset matching runs before custom demo scanning so prepared demo reports remain stable.
- Demo mode uses deterministic rules and does not require paid API access.
- Parser-backed scanning was chosen to avoid matching source-like text inside unrelated strings and comments.
- Refactoring reparses edited code and repeats until the scanner reaches a clean result or stops changing.
- Apply actions preserve the previous score and immediately request a new audit so the UI shows the transition.
- Local Geist fonts removed a production-build dependency on Google Fonts network access.
## Stage 05 update

Independent candidate checks prevent a lower score alone from authorizing broken edits. Whole revision review avoids overlapping patches. The scanner caps rewriting at four passes.

## Final review

Keep the original denominator fixed to expose withheld edits. Compare compiler messages across consumers to detect a broken caller. Preserve uncertain behavior for human review. Record expectation mismatches even when another compiler code identifies the same defect. These are engineering decisions, with evidence in b3c7c90 and 7cbaab2.

## Ultimate review · 23 December 2026

Keep style observations visible without penalizing executable width. Use exact diagnostics for historical comparison even when a new rule identifies the right defect. Reuse only the original project program inside a single request and compile changed drafts separately. Avoid installing an unsandboxed Python checker on the public service.

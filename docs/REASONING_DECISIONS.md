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

# Independent review protocol

**Status BLOCKED for 500 independently labelled cases.** No qualified blind reviewer, licensed adjudicated corpus, or independent performance estimate is recorded. The historical external checks and internal matrix remain development evidence.

## Collection and blinding

Use authorized, redistributable, de-identified files only. Retain license evidence and immutable provenance outside the reviewer packet. Exclude third-party targets and private material. Have a curator prepare opaque IDs and a randomized, offline source packet. Give each reviewer only IDs, language, the question to assess and source, plus a separate copy of phase-blind-review.csv. Withhold predictions, filenames revealing labels, original labels and other reviews. Reviewers inspect text without execution, cite evidence and record uncertain cases. A different adjudicator resolves disagreements before any scoring. Keep exclusions with reasons and count unavailable cases.

## Frozen input

Prepare a private JSON array. Every item needs nonempty strings for id, language (typescript, javascript, react or python), source (immutable citation), license, provenance (original label, source reviewer evidence and adjudication reference), category (one exact SlopGuard rule ID), group (related example family), repository (canonical owner/repo), split (development, validation or held-out), reviewer (pseudonymous ID) and code. Add boolean label (adjudicated presence of this rule), reviewed and eligible. Exclude unsupported items before freezing and retain the exclusion ledger. Merge all development and validation manifests into this input to detect overlap. Include synthetic fixtures as development only. Keep split allocation independent from algorithm outputs.

Run from the repository root with installed dependencies.

    node scripts/phase-evaluation.mjs freeze curated.json locked.json
    node scripts/phase-evaluation.mjs score locked.json results.json SHA256_FROM_FREEZE

Record the printed SHA-256 independently before scoring. Each output requires a fresh path. Freeze stores analyzer hashes, rejects identical files and prevents repository and family overlap across splits. Token four-gram Jaccard similarity of at least 0.85 requires common grouping. The gate also rejects known retrospective source hashes and repository names in held-out. It cannot verify identities, provenance, licenses or coverage of omitted development sources. Manually inspect renamed duplicates and use one independent item per related group when interpreting intervals.

## Interpretation

Each row tests only the named rule. Unrelated findings do not count. Report confusion matrices, precision, recall, F1, accuracy, specificity, FPR and FNR by language and category. Unsupported typing remains visible and counted in the denominator. Null means no denominator. Wilson 95% intervals on proportions assume independent cases. Do not present them as population intervals for clustered or selected samples. Under 500 approved held-out examples is a pilot. Avoid tuning to the held-out answers. Preserve private manifests and publish only approved summaries.
A synthetic harness smoke test exercised exact and near duplicate rejection, related repository leakage, tampered digest rejection and scoring of a clean TypeScript control. All passed. These harness checks supply no independent evidence.

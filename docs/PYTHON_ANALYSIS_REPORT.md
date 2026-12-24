# Phase 2 Python analysis

The internal matrix recovered 8 of 32 previous Python misses. Recall reached 40/64 (62.50%), below the 61/64 needed for the 95% goal. All 64 negative controls remained negative for their named rule. The checks reuse eight contexts per pair. They establish regression coverage only.

| Python result | Historical | Phase 2 |
|---|---:|---:|
| TP / TN / FP / FN | 32 / 64 / 0 / 32 | 40 / 64 / 0 / 24 |
| Target precision | 32/32 | 40/40 |
| Recall | 50% | 62.50% |
| F1 | 66.67% | 76.92% |
| Accuracy | 75% | 81.25% |
| Median / P95 ms | 1.074 / 5.420 | 0.500 / 1.870 |
| Drafts / eligible / introduced findings | 9 / 0 / 0 | 9 / 0 / 0 |

See [individual cases](PYTHON_MISSES.md). The remaining 24 are uncertain bindings, zero attributed to unsupported parsing. Each group of eight omits a module import. Even if a name looks conventional, a local object can expose the same method. The checker emits a NOT CHECKED observation and leaves the original security-rule label unmatched. No cases were relabelled. The timing samples come from different runs and cannot establish a causal speedup.

## Scope

The Lezer tree drives import, from-import and alias tracking, simple assignments, reassignment, parameter shadowing, class and nested function handling, list and string inference and selected string-returning chains. String recognition covers literals and direct str annotations. Optional values are left uncertain. Invalid syntax prevents semantic inspection. Full Python typing, dynamic imports, arbitrary object identity, complex destructuring, branch joins and all version-specific behavior remain outside these guarantees. No Python code runs during analysis.

Run **npx tsx tests/phase-python.ts**. Eleven positive/negative pairs, three unresolved module controls and a source-line assertion passed after the compiler started forwarding observations. Targeted ESLint passed. The tests exercise aliases, custom objects, legitimate string methods and nested shadowing.

## Provenance

Compared docs/matrix-results.json with the Phase 2 replay under phase/docs/matrix-results.json in the evidence directory. All 512 case objects, including code and expectations, matched exactly by parsed value. Both result arrays were checked against case index, rule, language and positive/negative class. SHA-256 of JSON.stringify(cases) was b7266d76781278b39dc6218d215316bb41081c87ffd016718e2383c50a3fa8e9. Phase 2 manifest SHA-256 199c4dbd47396b530949785f42aa0aac33b05ea1ff40f1e46c2bf885fda31d05. Historical recorded manifest SHA-256 5e650aad938de2151c87143b3525b235725f0513631c6a904c382259a706c7a4. The current historical manifest bytes do not match the old recorded hash even after LF normalization. Historical file identity remains unverified. The separate matrix-results-after.json lacks reproducible attribution to the inspected baseline and is excluded from this comparison.

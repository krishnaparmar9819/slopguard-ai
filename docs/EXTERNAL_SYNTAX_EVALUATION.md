# Four-language external syntax evaluation

The question for each source is whether SlopGuard reports a syntax failure where the upstream fixture expects a parser error. Positive means rejected or parsed with errors. A valid control means accepted by the upstream parser or compiler. It may still contain runtime, type or security defects.

| Language | N | TP | TN | FP | FN | Unsupported | Precision | Recall | F1 | Accuracy |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| JavaScript | 500 | 268 | 206 | 20 | 6 | 0 | 93.06% | 97.81% | 95.37% | 94.80% |
| TypeScript | 500 | 82 | 276 | 10 | 132 | 0 | 89.13% | 38.32% | 53.59% | 71.60% |
| Python | 500 | 171 | 234 | 34 | 61 | 0 | 83.41% | 73.71% | 78.26% | 81.00% |
| React JSX/TSX | 500 | 30 | 431 | 31 | 8 | 0 | 49.18% | 78.95% | 60.61% | 92.20% |

## Label provenance

The [manifest](external-syntax-freeze.json) lists each source path, revision, evidence kind, expected label, extension, content digest and structural fingerprint. Archive and license hashes are under archives. Source files are not redistributed. The following upstream projects supply MIT or MIT-style notices.

| Source at pinned revision | Label evidence | Selected |
|---|---|---|
| [Babel parser](https://github.com/babel/babel/tree/82e6e99b5d33e4e058474c8eb1e61a7c356661c3/packages/babel-parser/test/fixtures) | Local throws expectation or snapshot File AST with or without errors | 379 JS, 358 TS, 50 JSX/TSX |
| [Biome](https://github.com/biomejs/biome/tree/fe187124fb362f8e52a74609199a9f3b736f55ec/crates/biome_js_parser/tests) | Parser spec suite ok/error directories | 121 JS, 142 TS, 70 JSX/TSX |
| [Ruff](https://github.com/astral-sh/ruff/tree/c43b2afd786a3169a2dae50238f41932bfa81474/crates/ruff_python_parser) | fixtures.rs valid/invalid and inline ok/err groups | 295 Python |
| [mypy](https://github.com/python/mypy/tree/29081ec6a3e4964f25776bfa437a0dfd442fe844/test-data/unit) | Single parser test inputs with MypyFile or explicit file error output | 205 Python |
| [React compiler](https://github.com/facebook/react/tree/599f5cd016e136d27f191af4312be13d20284397/compiler/packages/babel-plugin-react-compiler/src/__tests__/fixtures/compiler) | Matching JSX-like input and successful Code snapshot, no Error section. These are indirect acceptance labels only | 380 React |

## Freeze and overlap controls

The corpus was assembled separately from SlopGuard predictions. Before loading the engine, the runner screened 5,706 candidate records. It excluded 1,235 prior fingerprint matches, 9 empty, oversized or NUL-containing files, 292 same-label duplicates and 175 cases from conflicting structural groups. It selected the first 500 unique groups per language in SHA-256 order, leaving 1,995 unused. No rebalancing followed scoring.

The comparison includes the previous TC39 parser ZIP, available benchmark JSON, source hashes, and literal strings from top-level tests, scripts and samples. Structural keys use TypeScript scanner token kinds across languages, with trivia and standalone hash-comment lines removed. Exact and structural keys are unique across all four sets. These are conservative similarity checks, especially for Python. They cannot exclude all semantic clones, prior exposure outside available records, or shared ancestry between parser projects. Previous external files available only as hashes received exact matching. Upstream authors supplied expectations independently of this evaluation. There was no blind human adjudication.

The runner froze all 2,000 records before scoring and checked the manifest again before importing the engine. It used the same neutral filename per extension, one source per invocation and an identical candidate. No fixture code was executed. Only verification.syntax contributed to the confusion matrix. Exceptions or other verdicts count as unsupported and are excluded from metric denominators. No such verdicts occurred. All engine hashes matched before and after. A separate recount matched all four confusion matrices.

## Interpretation

Syntax acceptance does not measure type correctness, React hooks, runtime behavior, security, or fix reliability. Each upstream suite has its own dialects, versions, parser options and early-error conventions. SlopGuard used its existing defaults. Reported disagreements include potential configuration differences. Zero unsupported verdicts does not imply full dialect support. The TypeScript run missed 132 of 214 expected rejections. React has only 38 expected rejections, and 375 of 380 compiler controls were accepted. Its high accuracy is sensitive to class imbalance. These are curated external fixtures, not production prevalence estimates.

## Reproduction

Use the recorded working-tree file hashes rather than relying on Git HEAD alone. Use the manifest's Node and TypeScript versions, Python 3, and the existing project dependencies. Download each pinned ZIP from https://codeload.github.com/OWNER/REPO/zip/REVISION and name it OWNER-REPO-REVISION.zip in a separate archive directory. Supply the [prior TC39 ZIP](https://codeload.github.com/tc39/test262-parser-tests/zip/0e808c74fbec780646434cad17bb22dc52461003) separately. Keep original bytes and line endings.

The initial command used freeze in place of run. Reproduce against the saved freeze using a fresh output path.

```text
npx tsx scripts/external-syntax.ts run ARCHIVE_DIRECTORY PRIOR_TC39_ZIP replay.json
```

- Manifest SHA-256 `06e51e6e4128454465d9c5c84b87e76a078a884dd111f01d15bb5fbf3358aefb`
- [First results](external-syntax-results.json) SHA-256 `6c1087fad22d8d9252555d3a9e77980638e86181215883ee5e11857704728580`

Future runs on these cases are regression replays.

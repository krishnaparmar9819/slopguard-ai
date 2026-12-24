# External JavaScript syntax benchmark

SlopGuard detected 278 of 467 grammar failures and flagged 10 of 1,533 valid programs. Precision was 96.53%, recall 59.53%, F1 73.64% and accuracy 90.05%. The 1,523 true negatives outnumber the 189 missed failures, so accuracy alone obscures low recall.

## Provenance

[TC39 parser tests](https://github.com/tc39/test262-parser-tests/tree/0e808c74fbec780646434cad17bb22dc52461003) supply the labels through their pass and fail directories. The [per-file notices](https://github.com/tc39/test262-parser-tests/blob/0e808c74fbec780646434cad17bb22dc52461003/licenses.md) map retained cases to Acorn (562, MIT), Shift (599, Apache 2.0), Esprima (349, BSD), Esmangle (322, BSD) and UglifyJS2 (168, BSD). Only paths, hashes, labels and measurements are stored here. Source was parsed without execution.

The upstream labels predate this run. No separate blind reviewer or human adjudication of SlopGuard findings was available. These labels measure ECMAScript grammar only. Parser dialect and version differences may affect results. There is no evidence here for runtime correctness, other languages, security, logic or auto-fix accuracy.

## Selection and isolation

Excluded early errors and equivalent explicit variants by directory. Of 2,712 pass/fail JS entries, 8 lacked matching notice entries, 147 failed input eligibility (empty token stream, module filename, NUL or size), 220 overlapped local fixture fingerprints, 116 belonged to conflicting label groups and 221 were duplicate shapes. Used every remaining case. Fingerprints use TypeScript token kinds without trivia, ignoring identifier names and literal values. One path per shape was selected by hash. This conservative grouping can collapse distinct semantics. Compared against string literals in top-level tests, samples and JSON values in tests and docs. Unrecorded prior exposure, transformed near-duplicates and overlap with upstream compiler development cannot be ruled out.

The [manifest](parser-freeze.json) was written before measurement. It pins actual working-tree analyzer hashes at Git base 4da36dee3f220f175c5ce166268a07d00f01b8df. The analyzer was unchanged. Each isolated input used case.js and an identical candidate to suppress edits. Only the verifier syntax status counted. FAILED predicted invalid. All 2,000 source hashes and token shapes were unique. Recounted the [results](parser-results.json) by source hash. Results SHA-256 was ee4015f77c526786f5fdd4ceb2310c1ab1761c09d32da3f92e3ca32ac043dae9.

## Replay

Use the same working files and dependencies, Node 26.15.0 and Python 3.14.8. Run from the project root. The runner checks the archive and regenerated manifest, including prior fixture exclusions, before scoring. Use a new output path. Future runs are replays.

```powershell
$zip = Join-Path $env:TEMP 'sg-0e808c74fbec780646434cad17bb22dc52461003.zip'
curl.exe -fLsS https://codeload.github.com/tc39/test262-parser-tests/zip/0e808c74fbec780646434cad17bb22dc52461003 -o $zip
npx tsx scripts/parser-benchmark.ts $zip replay.json
```

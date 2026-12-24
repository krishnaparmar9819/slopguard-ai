# JavaScript grammar regression replay

This is a tuned replay of the [original parser benchmark](PARSER_BENCHMARK.md). The [replay](parser-replay.json) records each case hash, original error group where applicable, new verdict and analyzer hashes. The runner checks the exact original manifest, results, archive and every source hash. Run `npx tsx scripts/parser-replay.ts <original-zip> new-results.json` with a new output path. No case is executed.

| Run | TP | TN | FP | FN | Precision | Recall | F1 | Accuracy |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Original | 278 | 1523 | 10 | 189 | 96.53% | 59.53% | 73.64% | 90.05% |
| Replay | 461 | 1533 | 0 | 6 | 100.00% | 98.72% | 99.35% | 99.70% |

## Original errors

Groups use the first Acorn script diagnostic for a missed invalid program. A program can violate several rules. The generic unexpected-token group includes trailing commas in declarations, invalid single-statement declarations, expression delimiters and misplaced keywords. These are diagnostic families, not independently adjudicated causes.

| Original error family | Count | Still missed |
|---|---:|---:|
| FN unexpected token or declaration placement | 48 | 0 |
| FN invalid assignment target or default operator | 37 | 0 |
| FN binding initialization or cover grammar | 24 | 0 |
| FN contextual keywords | 21 | 0 |
| FN misplaced rest element | 16 | 0 |
| FN loop initializer | 14 | 0 |
| FN module grammar or parse goal | 9 | 2 |
| FN accessor parameters | 8 | 0 |
| FN statement context | 6 | 0 |
| FN accepted by modern script grammar | 3 | 3 |
| FN meta properties or super | 2 | 0 |
| FN duplicate binding | 1 | 0 |
| FP HTML-style script comments | 8 | 0 |
| FP contextual let | 2 | 0 |

Acorn 8.19.2 checks plain JS against current script and module grammar because the upload has no explicit parse goal. TypeScript continues checking types and supplies existing diagnostic codes on joint rejection. TS-only parse failures limit coverage. The two module disagreements involve a default function export and a re-export. Modern script parsing accepts two class field examples and one legacy var initializer in a for-in loop. One additional FN appeared for a Unicode identifier accepted by Acorn. All six retain the original invalid label. Acorn contributed cases to the original corpus, so parser familiarity is another limitation.

## Reserved external validation

Reserve the [TC39 Test262 language tree](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/test/language) at this separate revision. Only revision metadata was fetched. No files from that tree were inspected or scored in this work. Keep this pool out of tuning. Before an independent run, filter to licensed standalone parse-negative and valid controls, respect script/module and strict flags, remove content and structural overlap with prior fixtures and this replay, and freeze the eligible manifest before analysis. Unique eligible count and independent performance remain unknown.

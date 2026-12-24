# Paired evaluation protocol

After freezing a8a36fc the same implementation session authored 32 synthetic pairs. This is a new internal set, without independent authorship. Each pair gives language, clean input, defective input, designated diagnostic and optional companion files. Only files, entry name and language enter the verifier. The matcher never executes examples. Freeze pairs and protocol before running npm run latest. Preserve first output. Subsequent runs are regression replays.

The clean half counts any issue as FP. On the defective half one matching rule earns TP, otherwise FN even if another warning fires. The semantic pass merges only TS2339 and TS2551. Precision is TP/(TP+FP), recall TP/(TP+FN), F1 their harmonic mean, accuracy (TP+TN)/64 and FPR FP/32. Unmatched issue count subtracts one exact hit per matched case from all reports. It includes secondary valid findings and cannot estimate issue-level precision without exhaustive labels.

Standard coverage means no incomplete flag. Python typing, syntax failure and missing context limit coverage. All cases count. Measure elapsed serial in-process reviews including cold initialization, median middle pair and nearest-rank P95. No network or browser overhead. Pair members are correlated. Earlier results remain in FINAL_BENCHMARK_COMPARISON.md.


## December 2026 engineering review

See [the issue register and replay instructions](../docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.

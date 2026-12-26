# FIX VERIFICATION REPORT

## Current reproducible results

The final release-gate replay measured 1/22 strict acceptance on both the untouched `97bd216` snapshot and `feature/advanced-smart-fix`. Both had 20 withheld proposals, one rejected draft and zero introduced diagnostics. The historical recorded 5/22 result below remains historical. Its exact measurement conditions have not been fully reconstructed, so the cause of the difference is Not Recorded. Do not attribute it to this feature or silently substitute one result for the other.

The separate new internal safely fixable cohort measured 8/8 accepted versus 1/8 on `97bd216`, with zero introduced findings on accepted fixes. It is an internal development set. Existing declaration controls reproduced 12/24 on both snapshots. These denominators are separate and must not be combined. None establishes general behavioral equivalence.

## Preserved historical report

Original 22 positions retained. Five passed static verification, 15 withheld, two blocked. See FIX_REJECTION_ANALYSIS.md. Declaration cases reached 24/24 eligible and separately 24/24 strict static including repeat application. Entry eligibility was 15/24. One trusted JS before/after fixture produced the expected output. No runtime claim for all drafts. Across the matrix 94/103 changed candidates eligible, zero introduced findings. Approval and application are separate user actions.

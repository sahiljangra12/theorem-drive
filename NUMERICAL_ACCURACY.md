# Numerical accuracy

A test passes if the relative error, or the absolute error for values near zero, is within the tolerance. The exact values are in `tests/numerical/reference.test.ts`.

| Quantity | Relative tolerance |
|---|---|
| Density, cumulative and tail probability | 1e-9 |
| Quantiles | 1e-7 |
| Mean / variance of a distribution | 1e-10 / 1e-9 |
| Normal distribution function | 1e-10 |
| Numerical integration of smooth functions | 1e-11 |
| Eigenvalues and singular values | 1e-12 |
| Tests, regression and most other results | 1e-8 unless a test states another value |

Nightly recomputation compares the stored Python and R references with fresh ones at 1e-8.

**Hard cases.** With polynomial predictors of degree 8, our QR keeps about 5 correct digits. At degree 11 it keeps fewer than 1. Any double-precision method has this problem, as TD-2026-03 shows. The tools show a condition-number warning.

# Changelog

## 1.0.0 (2026-12-29)

First public release: concept and theorem library, laboratories, calculators, experiments, datasets, notebooks, three working papers, verification suite and scheduled checks.

Fixed before release, found by our own tests:

- Least squares wrongly dropped a predictor when columns had very different scales (Longley data). Columns are now scaled before the rank decision.
- Singular values lost accuracy for matrices with entries near 1e-197. The matrix is now scaled first.
- Two expected answers in the coverage challenge were wrong. They are now computed and tested.
- Three build-time packages had known security advisories. They now use patched versions.

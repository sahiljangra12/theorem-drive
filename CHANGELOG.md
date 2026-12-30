# Changelog

## 30 December 2026

Light and dark switch in the header. Search forgives a typing slip. Research pictures on the home page suit the dark design. The learning rate experiment draws correctly at extreme settings.

## 1.1.0 (2026-12-29)

New shared design with Sahil Labs and the other seven labs: a new logo, one typeface (Mona Sans), one header, menu and footer, one set of buttons and greys, and dark as the default. Layouts were checked from 320 to 2560 pixels. Data, calculations and page addresses are unchanged.

## 1.0.0 (2026-12-29)

First public release: concept and theorem library, laboratories, calculators, experiments, datasets, notebooks, three working papers, verification suite and scheduled checks.

Fixed before release, found by our own tests:

- Least squares wrongly dropped a predictor when columns had very different scales (Longley data). Columns are now scaled before the rank decision.
- Singular values lost accuracy for matrices with entries near 1e-197. The matrix is now scaled first.
- Two expected answers in the coverage challenge were wrong. They are now computed and tested.
- Three build-time packages had known security advisories. They now use patched versions.

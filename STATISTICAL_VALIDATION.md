# Statistical validation

Reference values come from SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1 and R 4.6.2 (`pwr`, `sandwich`, `lmtest`). They are stored in `validation/fixtures/` and recomputed every night.

| Area | Compared with |
|---|---|
| 19 distributions: density, cumulative, tail, quantile, mean, variance | SciPy, R |
| t-tests, ANOVA, Levene, chi-square, Fisher, correlation, rank tests | SciPy, statsmodels, R |
| Proportion intervals, p-value adjustments, power | statsmodels, R |
| Linear regression with classical and robust errors, diagnostics, intervals | statsmodels, R |
| Logistic and Poisson regression | statsmodels, R |
| Ridge, lasso and elastic net | scikit-learn |
| Bayesian posteriors | SciPy |
| Interval coverage and test size | Simulation against exact or known rates |

Status: NUMERICALLY VERIFIED within the tolerances in [NUMERICAL_ACCURACY.md](NUMERICAL_ACCURACY.md). HUMAN REVIEW REQUIRED for interpretation text.

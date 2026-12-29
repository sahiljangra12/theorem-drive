title: Least squares
area: Linear algebra
exp: extrapolation
lab: lsq
refs: longley1967
summary: Fitting a model by making squared errors as small as possible.
## Intuition
When no line passes through every point, choose the one whose vertical misses, squared and added, are smallest. Squaring makes large misses count heavily, which is also why outliers matter so much.
## Formal definition
$\hat\beta$ minimises $\|y-X\beta\|^2$. Every minimiser satisfies the normal equations $X^\top X\hat\beta=X^\top y$. If $X$ has full column rank the solution is unique.
## Notation
- $X$: design matrix, one row per observation.
- $\hat\beta$: estimated coefficients.
- $e=y-X\hat\beta$: residuals.
## Assumptions
The algebra needs none beyond real numbers. Unbiasedness, standard errors and tests need statistical assumptions about $y$.
## Worked example
Points $(0,1.1)$, $(1,1.9)$, $(2,3.2)$, $(3,3.8)$, $(4,5.1)$. $\bar x=2$, $\bar y=3.02$, $\sum(x-\bar x)(y-\bar y)=9.9$, $\sum(x-\bar x)^2=10$. Slope $0.99$, intercept $3.02-1.98=1.04$.
## Derivation
$S(\beta)=y^\top y-2\beta^\top X^\top y+\beta^\top X^\top X\beta$. Its gradient is $-2X^\top y+2X^\top X\beta$. Setting it to zero gives the normal equations. The Hessian $2X^\top X$ is positive semidefinite, so any solution is a global minimum.
## Counterexample
With two identical columns the minimum value is still unique, but the coefficients are not: any split of the total between the twins fits equally well.
## Common mistakes
- Solving the normal equations by inverting $X^\top X$. QR keeps about twice as many digits; see TD-2026-03.
- Reading a small residual sum as evidence of cause.
- Minimising vertical distance when both variables carry error.
## Code
```python
import numpy as np
x = np.arange(5.); y = np.array([1.1, 1.9, 3.2, 3.8, 5.1])
b, rss, rank, sv = np.linalg.lstsq(np.column_stack([np.ones(5), x]), y, rcond=None)
print(b.round(4), rss.round(4), rank)
```
## Research applications
Linear regression, curve fitting, calibration and many forecasting methods are least-squares problems.

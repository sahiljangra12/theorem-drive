title: Numerical stability
area: Applied mathematics
exp: finite-difference-error
refs: longley1967
summary: Why correct formulas can give wrong answers on a computer.
## Intuition
Computers keep about 16 significant digits. Subtracting two nearly equal numbers cancels the good digits and leaves the rounding error. A formula that is right on paper can amplify that error until nothing is left.
## Formal definition
In double precision, $\mathrm{fl}(a\circ b)=(a\circ b)(1+\delta)$ with $|\delta|\le u=2^{-53}\approx1.1\times10^{-16}$, barring overflow and underflow. An algorithm is backward stable if its answer is exact for slightly perturbed input. For $Ax=b$ the relative error is then of order $\kappa(A)\,u$.
## Notation
- $u$: unit roundoff. $\varepsilon=2u$: machine epsilon.
- $\kappa$: condition number, a property of the problem and not of the algorithm.
## Assumptions
IEEE arithmetic and no overflow. A stable algorithm cannot rescue an ill-conditioned problem.
## Worked example
Variance of $10^8+1,\;10^8+2,\;10^8+3$ is $1$. The shortcut $\frac{\sum x^2-n\bar x^2}{n-1}$ subtracts numbers near $3\times10^{16}$, where doubles are $4$ apart, so its answer is unreliable. Centring first gives exactly $1$.
## Derivation
**Best step for a forward difference.** Truncation error is about $\frac h2|f''|$ and rounding error about $\frac{2u|f|}h$. The sum is smallest where the terms are equal in size: $h=2\sqrt{u|f|/|f''|}$, close to $\sqrt\varepsilon$ when $f$ and $f''$ are of order one.
## Counterexample
More precision is not a cure. In double precision, `0.1 + 0.2 == 0.3` is false, because none of the three is stored exactly.
## Common mistakes
- Testing floating-point numbers for exact equality.
- Forming $X^\top X$, which squares the condition number.
- Computing $1-F(x)$ for a tiny tail in place of the tail itself.
## Code
```python
import numpy as np
from scipy import stats
x = np.array([1e8 + 1, 1e8 + 2, 1e8 + 3])
print((np.sum(x**2) - 3 * x.mean()**2) / 2, x.var(ddof=1))
print(1 - stats.norm.cdf(10), stats.norm.sf(10))
```
## Research applications
Published results have changed because of software arithmetic. Working paper TD-2026-03 measures the effect for polynomial regression.

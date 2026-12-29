title: The integral
area: Core mathematics
exp: riemann-sums
refs: 
summary: Accumulation, area and probability for continuous quantities.
## Intuition
Cut a region into thin strips, add their areas and let the strips get thinner. The number you approach is the integral. For a density, the area over an interval is a probability.
## Formal definition
For $f$ on $[a,b]$, $\int_a^bf(x)\,dx$ is the common limit of the sums $\sum_i f(x_i^*)\,\Delta x_i$ as the widest strip shrinks to zero, when that limit exists for every choice of sample points.
## Notation
- $\int_a^b$: accumulate from $a$ to $b$.
- $dx$: the variable being accumulated over.
- $F$ with $F'=f$: an antiderivative.
## Assumptions
Continuous functions on a closed interval are always integrable. Unbounded functions and infinite ranges need an extra limit, which may not exist.
## Worked example
$\int_0^2x^2dx=\left[\frac{x^3}3\right]_0^2=\frac83$.
## Derivation
**Fundamental theorem.** Let $F(x)=\int_a^xf$ with $f$ continuous. Then $\frac{F(x+h)-F(x)}h=\frac1h\int_x^{x+h}f$, the average of $f$ over a short interval. By continuity it tends to $f(x)$, so $F'=f$.
## Counterexample
$\int_1^\infty\frac{dx}{x}$ diverges although $1/x\to0$. $\int_1^\infty\frac{dx}{x^2}=1$ converges.
## Common mistakes
- Reading the height of a density as a probability. Only area is probability.
- Integrating across a singularity such as $1/x$ at $0$.
- Forgetting that area below the axis counts as negative.
## Code
```python
from scipy.integrate import quad
import numpy as np
print(quad(lambda x: x**2, 0, 2)[0])
print(quad(lambda x: np.exp(-x*x/2)/np.sqrt(2*np.pi), -1.96, 1.96)[0])
```
## Research applications
Expected values, marginal distributions and Bayesian posteriors are integrals. Most have no closed form, which is why numerical integration matters.

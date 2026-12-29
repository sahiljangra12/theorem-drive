title: Expected value and variance
area: Probability
exp: expected-value-game
refs: 
summary: The balance point of a distribution, and its typical squared distance.
## Intuition
The expected value is the long-run average over many repetitions. Variance says how far single outcomes stray from it. Neither has to be a likely outcome: a die has expected value $3.5$.
## Formal definition
$E(X)=\sum_xx\,P(X=x)$ or $\int x f(x)\,dx$, provided the sum or integral converges absolutely. $\mathrm{Var}(X)=E[(X-\mu)^2]=E(X^2)-\mu^2$.
## Notation
- $\mu=E(X)$, $\sigma^2=\mathrm{Var}(X)$, $\sigma$: standard deviation.
- $\mathrm{Cov}(X,Y)=E[(X-\mu_X)(Y-\mu_Y)]$.
## Assumptions
Absolute convergence. The Cauchy law has no mean; a $t$ law with $2$ degrees of freedom has a mean and infinite variance.
## Worked example
Fair die: $E(X)=3.5$, $E(X^2)=\frac{91}6$, $\mathrm{Var}(X)=\frac{91}6-\frac{49}4=\frac{35}{12}\approx2.92$.
## Derivation
$\mathrm{Var}(X+Y)=E[(X-\mu_X+Y-\mu_Y)^2]=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$. Variances add only when the covariance is zero. Expected values add always.
## Counterexample
$X$ uniform on $\{-1,0,1\}$ and $Y=X^2$ have zero covariance but are dependent.
## Common mistakes
- Writing $E(1/X)=1/E(X)$. Jensen's inequality says otherwise.
- Adding standard deviations in place of variances.
- Dividing by $n$ when estimating $\sigma^2$ from a sample and expecting no bias.
## Code
```python
from fractions import Fraction as F
E = sum(F(k, 6) for k in range(1, 7)); E2 = sum(F(k * k, 6) for k in range(1, 7))
print(E, E2 - E**2)
```
## Research applications
Every estimator is judged by its expected value (bias) and variance (precision).

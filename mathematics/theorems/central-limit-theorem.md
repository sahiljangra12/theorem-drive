title: Central limit theorem
area: Probability
proof: sketch
exp: sampling-distribution
refs: 
summary: Standardised averages approach the normal distribution, whatever the population, if its variance is finite.
## Statement
Let $X_1,X_2,\dots$ be independent and identically distributed with mean $\mu$ and variance $0<\sigma^2<\infty$. Then for every real $z$, $P\left(\frac{\bar X_n-\mu}{\sigma/\sqrt n}\le z\right)\to\Phi(z)$.
## Assumptions
- Independent and identically distributed.
- Finite, non-zero variance.
- The theorem says nothing about how large $n$ must be.
## Intuition
A sum of many small independent pushes forgets the details of each push. Only the mean and variance survive.
## Notation
$\Phi$ is the standard normal distribution function. $\varphi_Y(t)=E(e^{itY})$ is the characteristic function of $Y$. $Y_i=(X_i-\mu)/\sigma$.
## Proof
**This is a sketch.** It relies on two facts we do not prove here.

1. $Y_i$ has mean $0$ and variance $1$. **Quoted fact A**: with a finite second moment, $\varphi_Y(t)=1-\frac{t^2}2+o(t^2)$ as $t\to0$.
2. For $S_n=\frac1{\sqrt n}\sum Y_i$, independence gives $\varphi_{S_n}(t)=\left[\varphi_Y(t/\sqrt n)\right]^n=\left[1-\frac{t^2}{2n}+o(1/n)\right]^n\to e^{-t^2/2}$.
3. $e^{-t^2/2}$ is the characteristic function of $N(0,1)$. **Quoted fact B** (Lévy's continuity theorem): convergence of characteristic functions to one that is continuous at $0$ implies convergence in distribution.

**Not proved here:** facts A and B.
## Numerical example
For exponential data and $n=10$, the standardised mean has skewness $2/\sqrt{10}\approx0.63$, so the normal curve is only a rough guide. At $n=250$ it is $0.13$.
## When assumptions fail
With infinite variance, as for a $t$ law with $1.5$ degrees of freedom, standardising by $\sqrt n$ does not give a normal limit.
## Applications
Approximate intervals and tests for means, proportions and regression coefficients.

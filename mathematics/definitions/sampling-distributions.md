title: Sampling distributions and standard errors
area: Statistics
exp: sampling-distribution
refs: student1908
summary: How an estimate would vary if you repeated the study.
## Intuition
You have one sample and one estimate. Imagine a thousand other samples, each with its own estimate. Their spread is the uncertainty in yours, and the standard error is its size.
## Formal definition
The sampling distribution of $T(X_1,\dots,X_n)$ is its distribution over repeated samples. The standard error is its standard deviation. For independent draws, $\mathrm{SE}(\bar X)=\sigma/\sqrt n$.
## Notation
- $\sigma$: spread of individuals.
- $s/\sqrt n$: estimated standard error of the mean.
## Assumptions
Independent observations with finite variance. With positively correlated observations the true standard error is larger.
## Worked example
Heights with $\sigma=8$ cm and $n=64$: $\mathrm{SE}=1$ cm. Halving it needs $n=256$.
## Derivation
$\mathrm{Var}(\bar X)=\frac1{n^2}\mathrm{Var}\left(\sum X_i\right)=\frac1{n^2}\cdot n\sigma^2=\frac{\sigma^2}n$, where independence removes every covariance.
## Counterexample
Measure one person $100$ times and treat the values as $100$ people. The formula gives a tiny standard error that says nothing about the population.
## Common mistakes
- Quoting the standard error as if it described individuals. That is the standard deviation.
- Ignoring clusters, such as pupils within schools.
- Believing a large sample removes bias. It only removes noise.
## Code
```python
import numpy as np
rng = np.random.default_rng(0)
m = rng.normal(170, 8, (20000, 64)).mean(axis=1)
print(m.std(ddof=1).round(3), 8 / 64**0.5)
```
## Research applications
Confidence intervals, tests and power calculations are all statements about sampling distributions.

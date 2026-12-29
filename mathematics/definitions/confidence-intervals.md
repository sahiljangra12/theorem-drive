title: Confidence intervals
area: Statistics
exp: interval-coverage
refs: wilson1927, bcd2001, clopper1934
summary: A method that captures the truth at a stated rate.
## Intuition
Think of a ring toss at a fixed peg. A 95% method lands around the peg in 95 of 100 throws. You see one ring and do not see the peg.
## Formal definition
$[L(X),U(X)]$ is a $1-\alpha$ confidence interval for $\theta$ if $P_\theta(L\le\theta\le U)\ge1-\alpha$ for every $\theta$ in the model.
## Notation
- $1-\alpha$: confidence level.
- $\bar x\pm t_{1-\alpha/2,\,n-1}\,s/\sqrt n$: the usual interval for a mean.
## Assumptions
The guarantee is only as good as the model: independence, and normality or a large enough sample for the $t$ interval.
## Worked example
$n=16$, $\bar x=50$, $s=8$: $\mathrm{SE}=2$, $t_{0.975,15}=2.131$, interval $50\pm4.26$, or $45.7$ to $54.3$.
## Derivation
$T=\frac{\bar X-\mu}{S/\sqrt n}$ has a $t_{n-1}$ law under normality, whatever $\mu$ is. So $P(-t\le T\le t)=1-\alpha$. Solve the inequalities for $\mu$.
## Counterexample
Take two draws from $U(\theta-\frac12,\theta+\frac12)$ and report the interval between them. It covers $\theta$ in exactly 50% of samples. Yet if the draws are more than $\frac12$ apart it is certain to contain $\theta$. The confidence level describes the method, not the interval in hand.
## Common mistakes
- "There is a 95% probability that $\mu$ is in this interval."
- Reading overlap of two intervals as "no difference".
- Confusing it with a prediction interval, which covers a new observation and is wider.
## Code
```python
from scipy import stats
print(stats.t.interval(0.95, 15, loc=50, scale=8 / 16**0.5))
```
## Research applications
An interval shows both the size of an effect and how well it is known, which a p-value alone does not.

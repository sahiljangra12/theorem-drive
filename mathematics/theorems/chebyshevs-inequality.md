title: Chebyshev's inequality
area: Probability
proof: complete
exp: coin-tossing
refs: 
summary: At most 1/k² of any distribution lies k or more standard deviations from its mean.
## Statement
If $X$ has mean $\mu$ and finite variance $\sigma^2>0$, then for every $k>0$, $P(|X-\mu|\ge k\sigma)\le\frac1{k^2}$.
## Assumptions
- Finite variance. Nothing about shape.
## Intuition
Variance is an average squared distance. Too many far-away values would make it larger than it is.
## Notation
$\sigma$ is the standard deviation, $k$ the number of standard deviations.
## Proof
Apply Markov's inequality to the non-negative variable $(X-\mu)^2$ with $a=k^2\sigma^2$: $P(|X-\mu|\ge k\sigma)=P((X-\mu)^2\ge k^2\sigma^2)\le\frac{\sigma^2}{k^2\sigma^2}=\frac1{k^2}$. $\blacksquare$
## Numerical example
At $k=2$ the bound is $25\%$. For a normal variable the true value is $4.6\%$.
## When assumptions fail
With infinite variance the bound has no meaning: there is no $\sigma$. The bound cannot be improved in general: the law with values $-k,0,k$ and probabilities $\frac1{2k^2},1-\frac1{k^2},\frac1{2k^2}$ for $k\ge1$ attains it.
## Applications
Guarantees that hold for any distribution, and a short proof of the weak law of large numbers.

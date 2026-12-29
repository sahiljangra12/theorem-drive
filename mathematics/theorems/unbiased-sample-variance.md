title: Why the sample variance divides by n − 1
area: Statistics
proof: complete
exp: sampling-distribution
refs: student1908
summary: Dividing by n − 1 makes the sample variance unbiased, for any distribution with finite variance.
## Statement
Let $X_1,\dots,X_n$ with $n\ge2$ be independent with common mean $\mu$ and finite variance $\sigma^2$. Then $S^2=\frac1{n-1}\sum_i(X_i-\bar X)^2$ satisfies $E(S^2)=\sigma^2$.
## Assumptions
- Independence, or zero correlation.
- Common mean and finite common variance. No normality.
## Intuition
Deviations are measured from the sample mean, which sits in the middle of the sample. They are a little too small, by exactly one observation's worth.
## Notation
$\bar X$ is the sample mean, with $\mathrm{Var}(\bar X)=\sigma^2/n$.
## Proof
Since $X_i-\bar X=(X_i-\mu)-(\bar X-\mu)$, expanding and using $\sum_i(X_i-\mu)=n(\bar X-\mu)$ gives $\sum_i(X_i-\bar X)^2=\sum_i(X_i-\mu)^2-n(\bar X-\mu)^2$. Take expectations: $n\sigma^2-n\cdot\frac{\sigma^2}n=(n-1)\sigma^2$. Divide by $n-1$. $\blacksquare$
## Numerical example
Draw two values from $\{0,2\}$ with equal chance ($\sigma^2=1$). The four samples give $S^2=0,2,2,0$, with mean $1$. Dividing by $n$ gives a mean of $\frac12$.
## When assumptions fail
With correlation $\rho$ between every pair, $E(S^2)=\sigma^2(1-\rho)$. Also, unbiased is not best: for normal data dividing by $n+1$ has smaller mean squared error. And $S$ is a biased estimator of $\sigma$, by Jensen's inequality.
## Applications
Used in every $t$-test and confidence interval for a mean.

title: Weak law of large numbers
area: Probability
proof: complete
exp: averages-that-never-settle
refs: 
summary: Averages of independent draws get close to the mean with high probability.
## Statement
Let $X_1,X_2,\dots$ be independent with the same mean $\mu$ and the same finite variance $\sigma^2$. Then for every $\varepsilon>0$, $P(|\bar X_n-\mu|\ge\varepsilon)\to0$ as $n\to\infty$.
## Assumptions
- Independence. Zero correlation is enough for this proof.
- Common mean and finite common variance.
- Finite variance makes the proof short. Khinchin's version needs only a finite mean and identical distributions, with a different proof.
## Intuition
Averaging lets high and low values offset each other. The spread of the average shrinks like $1/\sqrt n$.
## Notation
$\bar X_n=\frac1n\sum_{i=1}^nX_i$.
## Proof
$E(\bar X_n)=\mu$ by linearity. Covariances vanish, so $\mathrm{Var}(\bar X_n)=\frac1{n^2}\sum_i\sigma^2=\frac{\sigma^2}n$. Chebyshev's inequality gives
$$P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}\to0.\quad\blacksquare$$
## Numerical example
For a fair coin, $\sigma^2=\frac14$. With $n=10{,}000$ and $\varepsilon=0.02$ the bound is $\frac{0.25}{10000\cdot0.0004}=0.0625$. The true probability is far smaller, about $0.00007$.
## When assumptions fail
Averages of independent Cauchy variables have the same Cauchy distribution for every $n$. They never settle.
## Applications
Justifies estimating a mean by a sample average, and Monte Carlo integration.

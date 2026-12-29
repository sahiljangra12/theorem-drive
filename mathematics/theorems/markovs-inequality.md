title: Markov's inequality
area: Probability
proof: complete
exp: averages-that-never-settle
refs: 
formal: markov_list
summary: A non-negative variable with a small mean is rarely large.
## Statement
If $X\ge0$ and $a>0$, then $P(X\ge a)\le\frac{E(X)}a$.
## Assumptions
- $X\ge0$.
- $a>0$. If $E(X)=\infty$ the statement is true and empty.
## Intuition
If average savings are \$1,000, at most a tenth of people can hold \$10,000 or more. Otherwise they alone would push the average higher.
## Notation
$\mathbf 1\{X\ge a\}$ is $1$ when $X\ge a$ and $0$ otherwise.
## Proof
For every outcome, $a\,\mathbf 1\{X\ge a\}\le X$: if $X\ge a$ the left side is $a\le X$, and otherwise it is $0\le X$. Take expectations: $a\,P(X\ge a)\le E(X)$. Divide by $a$. $\blacksquare$

The version for a finite list of whole numbers is also checked in Lean: $a\cdot\#\{i:x_i\ge a\}\le\sum_ix_i$.
## Numerical example
Exponential with mean $1$: the bound for $P(X\ge3)$ is $0.333$; the true value is $e^{-3}\approx0.050$. The bound is safe and loose.
## When assumptions fail
Let $X=\pm10$ with equal chance. $E(X)=0$, but $P(X\ge5)=\frac12>0$. Non-negativity is essential.
## Applications
Chebyshev's inequality follows from it, and through it the law of large numbers.

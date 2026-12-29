title: Sequences, series and convergence
area: Core mathematics
exp: series-convergence
refs: 
summary: When an endless sum has a finite value.
## Intuition
A sequence converges if its terms settle at a number. A series converges if its running totals do. Terms going to zero is required, and is not enough.
## Formal definition
$s_n=\sum_{k=1}^na_k$ converges to $s$ if for every $\varepsilon>0$ there is an $N$ with $|s_n-s|<\varepsilon$ for all $n\ge N$. Then we write $\sum_{k=1}^\infty a_k=s$.
## Notation
- $a_n\to a$: the sequence converges to $a$.
- $\sum_{k=1}^\infty a_k$: a limit of partial sums, not a literal infinite addition.
## Assumptions
Rearranging terms is safe only for absolutely convergent series, where $\sum|a_k|$ is finite.
## Worked example
Geometric series: $\sum_{k=0}^\infty r^k=\frac1{1-r}$ for $|r|<1$. With $r=\frac12$ the total is $2$.
## Derivation
$(1-r)(1+r+\dots+r^n)=1-r^{n+1}$ because the middle terms cancel. Divide by $1-r$ and use $r^{n+1}\to0$ when $|r|<1$.
## Counterexample
The harmonic series $\sum1/k$ diverges although $1/k\to0$. Group terms: $\frac13+\frac14>\frac12$, $\frac15+\dots+\frac18>\frac12$, and so on without end.
## Common mistakes
- Concluding convergence because the terms vanish.
- Judging from a computer sum. The harmonic series passes $20$ only after more than $270$ million terms.
- Using the geometric formula with $|r|\ge1$.
## Code
```python
from math import log
H = sum(1/k for k in range(1, 10**6 + 1))
print(H, H - log(10**6))
```
## Research applications
Probabilities over infinitely many outcomes must add to one, which is a statement about a convergent series.

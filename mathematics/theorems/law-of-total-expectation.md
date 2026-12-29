title: Law of total expectation
area: Probability
proof: complete
exp: joint-normal
refs: 
summary: The overall mean is the average of the conditional means.
## Statement
Let $X$ and $Y$ be discrete with $E|X|<\infty$. Then $E(X)=E[E(X\mid Y)]$.
## Assumptions
- $E|X|<\infty$, which allows the order of summation to be exchanged.
- Discrete variables, for this proof. The result holds in general with a measure-theoretic definition of conditional expectation.
## Intuition
The mean height of a school is the average of class means, weighted by class size.
## Notation
$g(y)=E(X\mid Y=y)=\sum_xx\,P(X=x\mid Y=y)$, and $E(X\mid Y)=g(Y)$.
## Proof
$$E[g(Y)]=\sum_yP(Y=y)\sum_xx\,\frac{P(X=x,Y=y)}{P(Y=y)}=\sum_xx\sum_yP(X=x,Y=y)=\sum_xx\,P(X=x)=E(X).$$
The sum over $y$ runs over values with $P(Y=y)>0$. Exchanging the sums is allowed by Fubini's theorem, since $\sum_{x,y}|x|\,P(X=x,Y=y)=E|X|<\infty$. $\blacksquare$
## Numerical example
$30\%$ of parts come from line A with mean life $100$ h and $70\%$ from line B with mean life $80$ h. Overall: $0.3\cdot100+0.7\cdot80=86$ h.
## When assumptions fail
If $E|X|=\infty$, the iterated average can exist while $E(X)$ does not. Let $Y$ have $E|Y|=\infty$ and set $X=SY$, where $S=\pm1$ is a fair coin independent of $Y$. Every conditional mean $E(X\mid Y)$ is $0$, yet $E(X)$ is undefined.
## Applications
Stratified sampling, mixture models, decision trees and causal standardisation.

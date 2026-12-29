title: Law of total variance
area: Probability
proof: complete
exp: joint-normal
refs: 
summary: Total variance is variance within groups plus variance between groups.
## Statement
If $E(X^2)<\infty$, then $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]+\mathrm{Var}(E[X\mid Y])$.
## Assumptions
- $E(X^2)<\infty$.
- The law of total expectation.
## Intuition
People differ from their group mean, and group means differ from each other. The two sources add up.
## Notation
$g(Y)=E(X\mid Y)$. $\mathrm{Var}(X\mid Y)=E(X^2\mid Y)-g(Y)^2$.
## Proof
Take expectations of the definition: $E[\mathrm{Var}(X\mid Y)]=E[E(X^2\mid Y)]-E[g(Y)^2]=E(X^2)-E[g(Y)^2]$.
Also $\mathrm{Var}(g(Y))=E[g(Y)^2]-(E[g(Y)])^2=E[g(Y)^2]-(E X)^2$.
Add the two lines. The terms $E[g(Y)^2]$ cancel, leaving $E(X^2)-(EX)^2=\mathrm{Var}(X)$. $\blacksquare$
## Numerical example
Two equal groups with means $10$ and $14$ and variance $9$ in each: within $9$, between $4$, total $13$.
## When assumptions fail
If $E(X^2)=\infty$, the right side can be meaningless: it may contain $\infty$ and hide which part is infinite.
## Applications
ANOVA, random-effects models, intraclass correlation, and the variance of a posterior mean.

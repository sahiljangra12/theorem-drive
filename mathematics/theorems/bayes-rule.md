title: Bayes' rule
area: Probability
proof: complete
exp: base-rates
refs: bayes1763
summary: How to reverse a conditional probability.
## Statement
Let $B_1,\dots,B_k$ be a partition of the sample space with $P(B_j)>0$, and let $P(A)>0$. Then
$$P(B_j\mid A)=\frac{P(A\mid B_j)P(B_j)}{\sum_{i=1}^kP(A\mid B_i)P(B_i)}.$$
## Assumptions
- The $B_j$ do not overlap and cover everything.
- $P(A)>0$ and every $P(B_j)>0$.
## Intuition
List every way the evidence could have arisen. The updated probability of one explanation is its share of the total.
## Notation
$P(B_j)$: prior. $P(A\mid B_j)$: likelihood. $P(B_j\mid A)$: posterior.
## Proof
By definition $P(B_j\mid A)=\frac{P(A\cap B_j)}{P(A)}$ and $P(A\cap B_j)=P(A\mid B_j)P(B_j)$. The sets $A\cap B_i$ are disjoint with union $A$, so $P(A)=\sum_iP(A\cap B_i)=\sum_iP(A\mid B_i)P(B_i)$. Substitute. $\blacksquare$
## Numerical example
Base rate $1\%$, sensitivity $95\%$, specificity $95\%$: $\frac{0.95\cdot0.01}{0.95\cdot0.01+0.05\cdot0.99}=\frac{0.0095}{0.059}\approx16.1\%$.
## When assumptions fail
If an explanation is left out of the partition, the listed ones share its probability and look too likely.
## Applications
Diagnostic testing, spam filters, forensic reasoning and Bayesian inference.

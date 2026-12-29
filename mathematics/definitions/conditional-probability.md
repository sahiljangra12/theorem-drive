title: Conditional probability and independence
area: Probability
exp: conditional-tree
refs: bayes1763
summary: Updating a probability when you learn something.
## Intuition
Learning that an event happened removes every outcome in which it did not. Probability is then shared out again among what remains.
## Formal definition
For $P(B)>0$: $P(A\mid B)=\frac{P(A\cap B)}{P(B)}$. $A$ and $B$ are independent if $P(A\cap B)=P(A)P(B)$.
## Notation
- $P(A\mid B)$: probability of $A$ given $B$.
- $A\perp B$: independent.
## Assumptions
$P(B)>0$. Conditioning on an event of probability zero, such as an exact value of a continuous variable, needs densities.
## Worked example
Faults occur in $2\%$ of machines. An alarm rings for $95\%$ of faulty and $6\%$ of sound machines. $P(\text{fault}\mid\text{alarm})=\frac{0.02\times0.95}{0.02\times0.95+0.98\times0.06}=\frac{0.019}{0.0778}\approx24.4\%$.
## Derivation
**Total probability.** $A=(A\cap B)\cup(A\cap B^c)$ and the parts do not overlap, so $P(A)=P(A\mid B)P(B)+P(A\mid B^c)P(B^c)$. This is the denominator above.
## Counterexample
Mutually exclusive events with positive probability are never independent: if one happens, the other cannot.
## Common mistakes
- Swapping $P(A\mid B)$ and $P(B\mid A)$.
- Ignoring the base rate.
- Assuming that independence survives conditioning. Two independent causes of an event become dependent once the event is known.
## Code
```python
p, se, fp = 0.02, 0.95, 0.06
print(p * se / (p * se + (1 - p) * fp))
```
## Research applications
Screening, reliability, classification and every Bayesian analysis rest on this definition.

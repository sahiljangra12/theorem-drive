title: Logic and proof
area: Core mathematics
exp: series-convergence
refs: 
summary: Direct proof, contradiction and induction, and why examples are not enough.
## Intuition
An example shows that something can happen. A proof shows that it must. One counterexample destroys a general claim; a million agreeing examples do not establish it.
## Formal definition
A proof of "$P$ implies $Q$" is a finite chain of statements that starts from $P$ and accepted facts, where each statement follows from earlier ones, and that ends at $Q$. **Induction**: if $S(1)$ holds and $S(k)$ implies $S(k+1)$ for every $k\ge1$, then $S(n)$ holds for all $n\ge1$.
## Notation
- $P\Rightarrow Q$: if $P$ then $Q$. Its converse is $Q\Rightarrow P$, a different claim.
- $\neg Q\Rightarrow\neg P$: the contrapositive, equivalent to $P\Rightarrow Q$.
- $\forall$, $\exists$: for all, there exists. Their order matters.
## Assumptions
State what you may use. Induction needs a statement indexed by whole numbers and a base case that has really been checked.
## Worked example
**Contradiction.** Suppose $\sqrt2=a/b$ in lowest terms. Then $a^2=2b^2$, so $a$ is even, say $a=2c$. Then $b^2=2c^2$, so $b$ is even as well. That contradicts lowest terms, so $\sqrt2$ is irrational.
## Derivation
**Induction.** Claim: $1+2+\dots+n=\frac{n(n+1)}2$. For $n=1$ both sides are $1$. If it holds for $k$, then adding $k+1$ gives $\frac{k(k+1)}2+(k+1)=\frac{(k+1)(k+2)}2$, which is the claim for $k+1$. Our Lean file proves the same identity, and the "square is even" step above.
## Counterexample
$n^2+n+41$ is prime for $n=0,1,\dots,39$. At $n=40$ it equals $41^2$. Forty confirmations did not make a theorem.
## Common mistakes
- Proving the converse in place of the claim.
- Skipping the base case.
- Using the conclusion inside the argument.
- Calling a simulation a proof.
## Code
```python
from math import isqrt
prime = lambda m: m > 1 and all(m % d for d in range(2, isqrt(m) + 1))
print(next(n for n in range(100) if not prime(n * n + n + 41)))
```
## Research applications
Statistical claims are usually conditional: *if* the model holds, *then* the interval covers. Logic keeps the "if" visible.

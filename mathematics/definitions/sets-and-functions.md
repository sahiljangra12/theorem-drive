title: Sets and functions
area: Core mathematics
exp: conditional-tree
refs: 
summary: The language that every definition in statistics is written in.
## Intuition
A set is a collection with a clear rule for membership. A function is a machine that gives exactly one output for each allowed input. Probability uses both: events are sets of outcomes, and a random variable is a function that turns each outcome into a number.
## Formal definition
For sets $A$ and $B$, a function $f:A\to B$ assigns to every $a\in A$ exactly one $f(a)\in B$. $A$ is the domain and $B$ the codomain. The preimage of $S\subseteq B$ is $f^{-1}(S)=\{a\in A: f(a)\in S\}$.
## Notation
- $x\in A$: $x$ is a member of $A$.
- $A\cup B$, $A\cap B$, $A^c$: union, intersection, complement.
- $\{x: P(x)\}$: all $x$ for which $P(x)$ is true.
## Assumptions
The domain must be stated. $f(x)=1/x$ is not a function on all real numbers, because $0$ has no output.
## Worked example
Roll two dice. The sample space has $36$ equally likely ordered pairs. Let $S(i,j)=i+j$. The event "the total is 4" is the preimage $S^{-1}(\{4\})=\{(1,3),(2,2),(3,1)\}$, so its probability is $3/36=1/12$.
## Derivation
De Morgan's law $(A\cup B)^c=A^c\cap B^c$: an element is in the left side exactly when it is not in $A$ or $B$, which means it is not in $A$ and not in $B$. That is the definition of the right side. We also checked the logical form of this law in Lean.
## Counterexample
"Assign to each positive number its square root" is not a function until you say which root. Both $2$ and $-2$ square to $4$.
## Common mistakes
- Confusing $\{x\}$, a set, with $x$, its member.
- Treating $f^{-1}(S)$ as if it needed an inverse function. Preimages always exist.
- Forgetting that $A\subseteq B$ allows $A=B$.
## Code
```python
from itertools import product
omega = list(product(range(1, 7), repeat=2))
event = [w for w in omega if sum(w) == 4]
print(event, len(event) / len(omega))
```
## Research applications
Defining a target population is defining a set. Many disputes about a result come from two studies using different sets under one name.

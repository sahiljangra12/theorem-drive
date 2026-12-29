title: Limits and continuity
area: Core mathematics
exp: secant-to-tangent
refs: 
summary: What a function approaches, even where it has no value.
## Intuition
A limit describes where values are heading as the input gets close to a point. It does not ask what happens at the point itself. A function is continuous when the two agree.
## Formal definition
$\lim_{x\to a}f(x)=L$ means: for every $\varepsilon>0$ there is a $\delta>0$ such that $0<|x-a|<\delta$ implies $|f(x)-L|<\varepsilon$. $f$ is continuous at $a$ if $\lim_{x\to a}f(x)=f(a)$.
## Notation
- $\varepsilon$: how close the output must be.
- $\delta$: how close the input must be to achieve that.
- $x\to a^+$, $x\to a^-$: approaching from the right or the left.
## Assumptions
$f$ must be defined at points arbitrarily close to $a$, but not necessarily at $a$. A two-sided limit exists only if both one-sided limits exist and are equal.
## Worked example
$\frac{x^2-4}{x-2}$ is undefined at $x=2$. For $x\ne2$ it equals $x+2$, so its limit there is $4$.
## Derivation
To prove $\lim_{x\to2}3x=6$, let $\varepsilon>0$ and choose $\delta=\varepsilon/3$. If $0<|x-2|<\delta$ then $|3x-6|=3|x-2|<3\delta=\varepsilon$.
## Counterexample
$\sin(1/x)$ has no limit at $0$: it takes the values $1$ and $-1$ at points as close to $0$ as you like.
## Common mistakes
- Plugging in the point and calling that the limit.
- Choosing $\delta$ before $\varepsilon$.
- Trusting a table of values: rounding can hide the behaviour very close to the point.
## Code
```python
f = lambda x: (x * x - 4) / (x - 2)
for h in (1e-1, 1e-3, 1e-5):
    print(h, round(f(2 + h), 6), round(f(2 - h), 6))
```
## Research applications
Consistency of an estimator, regression discontinuity effects and derivatives are all defined through limits.

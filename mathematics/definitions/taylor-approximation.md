title: Taylor approximation
area: Core mathematics
exp: taylor-polynomials
refs: 
summary: Replacing a function by a polynomial, with a bound on the error.
## Intuition
Match a function's value, slope and bending at one point and you get a polynomial that imitates it nearby. How far the imitation can be trusted is a separate question, answered by the remainder.
## Formal definition
If $f$ has $n+1$ continuous derivatives near $a$, then
$$f(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k+\frac{f^{(n+1)}(c)}{(n+1)!}(x-a)^{n+1}$$
for some $c$ between $a$ and $x$.
## Notation
- $f^{(k)}(a)$: the $k$-th derivative at $a$.
- $R_n(x)$: the last term, the remainder.
## Assumptions
Enough derivatives between $a$ and $x$. Having infinitely many derivatives does not guarantee that the series equals the function.
## Worked example
$e^{0.1}\approx1+0.1+0.005=1.105$. The remainder is at most $e^{0.1}\cdot0.1^3/6<0.0002$. The true value is $1.10517\ldots$
## Derivation
Repeatedly integrate by parts: $f(x)=f(a)+\int_a^xf'(t)dt=f(a)+f'(a)(x-a)+\int_a^x(x-t)f''(t)dt$, and so on. The final integral, by the mean value theorem for integrals, takes the stated form.
## Counterexample
$f(x)=e^{-1/x^2}$ with $f(0)=0$ has every derivative equal to $0$ at $0$. Its Taylor series is $0$ everywhere, but $f(x)>0$ for $x\ne0$.
## Common mistakes
- Using a series outside its radius of convergence.
- Quoting the approximation without the error.
- Expanding around a point far from where you need the answer.
## Code
```python
import math
approx = sum(0.1**k / math.factorial(k) for k in range(3))
print(approx, math.exp(0.1) - approx)
```
## Research applications
The delta method, Newton's method and the quadratic approximation of a log-likelihood all come from Taylor's theorem.

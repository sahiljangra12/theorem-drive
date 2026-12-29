title: For convex functions, local minima are global
area: Optimization
proof: complete
exp: learning-rate
refs: 
summary: Convexity turns a local check into a global guarantee.
## Statement
Let $f$ be convex on a convex set $C\subseteq\mathbb R^p$. If $x^*\in C$ is a local minimiser of $f$ over $C$, it is a global minimiser. If $f$ is also differentiable on an open convex $C$, then $\nabla f(x^*)=0$ implies that $x^*$ is a global minimiser.
## Assumptions
- $C$ is convex and $f$ is convex on it.
- For the second claim: differentiability, and $C$ open.
## Intuition
If a lower point existed anywhere, the straight path toward it would go down immediately, so you were not at a local minimum.
## Notation
$x_t=(1-t)x^*+ty$ for $0\le t\le1$.
## Proof
**First claim.** Suppose $f(y)<f(x^*)$ for some $y\in C$. By convexity, for $0<t\le1$, $f(x_t)\le(1-t)f(x^*)+tf(y)<f(x^*)$. As $t\to0$, $x_t\to x^*$, so there are points arbitrarily close to $x^*$ with smaller values. That contradicts local minimality.

**Second claim.** Convexity gives $\frac{f(x_t)-f(x^*)}t\le f(y)-f(x^*)$. Let $t\to0^+$: the left side tends to $\nabla f(x^*)^\top(y-x^*)=0$. So $f(y)\ge f(x^*)$ for every $y\in C$. $\blacksquare$
## Numerical example
Least squares: $\nabla=0$ has the solution $(1.04,0.99)$ for our five points. No search for better valleys is needed.
## When assumptions fail
$f(x)=x^4-3x^2+x$ has a local minimum near $x\approx1.13$ that is not global; the global one is near $x\approx-1.30$.
## Applications
Why convex losses are attractive: any sensible descent method that converges finds the best fit.

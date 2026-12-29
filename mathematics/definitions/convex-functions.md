title: Convex functions
area: Applied mathematics
exp: learning-rate
lab: optimise
refs: jensen1906
summary: Bowl-shaped functions, where every local minimum is global.
## Intuition
Join any two points on the graph with a straight line. If the graph never rises above that line, the function is convex. There are no false valleys, so walking downhill is safe.
## Formal definition
$f$ is convex on a convex set if $f(tx+(1-t)y)\le tf(x)+(1-t)f(y)$ for all $x,y$ and $0\le t\le1$. It is strictly convex if the inequality is strict for $x\ne y$ and $0<t<1$.
## Notation
- $\nabla^2f\succeq0$: the Hessian is positive semidefinite.
- $\mu$-strongly convex: $f(x)-\frac\mu2\|x\|^2$ is convex.
## Assumptions
The domain must be convex. The Hessian test needs two continuous derivatives.
## Worked example
$f(x)=x^2$: $tx^2+(1-t)y^2-(tx+(1-t)y)^2=t(1-t)(x-y)^2\ge0$.
## Derivation
**Second-derivative test.** If $f''\ge0$, then $f'$ is non-decreasing. For $x<z<y$, the mean value theorem gives a slope over $[x,z]$ no larger than the slope over $[z,y]$. Rearranging that inequality gives the definition.
## Counterexample
$x^3$ has a single stationary point and is not convex: it bends down for $x<0$.
## Common mistakes
- Believing convex functions always have a minimum: $e^x$ does not.
- Believing the minimiser is always unique: $f(x)=\max(0,|x|-1)$ is flat on $[-1,1]$.
- Checking convexity along the axes only.
## Code
```python
import numpy as np
H = np.array([[1, 2], [2, 6.]])
print(np.linalg.eigvalsh(H).round(4), "convex:", bool((np.linalg.eigvalsh(H) >= 0).all()))
```
## Research applications
Least squares, logistic regression, ridge and lasso are convex problems. Neural network training is not.

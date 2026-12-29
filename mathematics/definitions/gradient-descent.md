title: Gradient descent
area: Applied mathematics
exp: learning-rate
lab: optimise
refs: robbins1951
summary: Walking downhill, and choosing the size of each step.
## Intuition
Stand on a slope in fog. Feel which way is steepest down, step, and repeat. Steps that are too small take forever; steps that are too large jump across the valley and climb the other side.
## Formal definition
$x_{k+1}=x_k-\eta\nabla f(x_k)$ with learning rate $\eta>0$.
## Notation
- $\eta$: learning rate.
- $L$: a bound on curvature, $\|\nabla f(x)-\nabla f(y)\|\le L\|x-y\|$.
- $\kappa=L/\mu$: condition number.
## Assumptions
For convex $f$ with $L$-Lipschitz gradient and a minimiser, $\eta\le1/L$ guarantees that $f(x_k)$ approaches the minimum. Without convexity you can only expect stationary points.
## Worked example
$f(x)=\frac12x^2$, $x_0=3$, $\eta=0.5$: $3,\;1.5,\;0.75,\ldots$ With $\eta=2.5$ each step multiplies by $-1.5$ and the method diverges.
## Derivation
On $f(x)=\frac L2x^2$, $x_{k+1}=(1-\eta L)x_k$. This shrinks exactly when $|1-\eta L|<1$, that is $0<\eta<2/L$. The general convergence proof is on the [theorem page](/theorem/gradient-descent-rate/).
## Counterexample
On $f(x,y)=\frac12(x^2-y^2)+\frac1{20}y^4$, starting exactly at $y=0$ leads to the saddle at the origin, which is not a minimum.
## Common mistakes
- Reading a small step as convergence. It may be a small learning rate.
- Leaving variables on very different scales, which makes $\kappa$ large.
- Claiming a global minimum for a non-convex problem.
## Code
```python
x, path = 3.0, []
for _ in range(5):
    x -= 0.5 * x
    path.append(x)
print(path)
```
## Research applications
It trains most machine learning models, usually with random mini-batches and adaptive step sizes.

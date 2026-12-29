title: Partial derivatives and the gradient
area: Core mathematics
exp: learning-rate
refs: rosenbrock1960
summary: The direction in which a function of several variables rises fastest.
## Intuition
On a hillside the slope depends on which way you face. The gradient collects the slopes along each axis into one arrow that points straight uphill. Its length is the steepness.
## Formal definition
$\frac{\partial f}{\partial x_j}$ is the derivative with the other variables held fixed. $\nabla f=\left(\frac{\partial f}{\partial x_1},\dots,\frac{\partial f}{\partial x_p}\right)$. The Hessian $H$ has entries $\frac{\partial^2f}{\partial x_i\partial x_j}$.
## Notation
- $\nabla f(x)$: the gradient at $x$.
- $D_uf=\nabla f\cdot u$: slope in the unit direction $u$.
## Assumptions
The formula for directional slopes needs $f$ to be differentiable, which is more than having partial derivatives.
## Worked example
$f(x,y)=x^2+3xy$ has $\nabla f=(2x+3y,\;3x)$. At $(1,2)$ it is $(8,3)$. In the direction $(0,1)$ the slope is $3$.
## Derivation
By Cauchy–Schwarz, $D_uf=\nabla f\cdot u\le\|\nabla f\|\,\|u\|=\|\nabla f\|$ for unit $u$, with equality when $u$ points along $\nabla f$. So the gradient is the direction of steepest increase.
## Counterexample
$f(x,y)=\frac{xy}{x^2+y^2}$ with $f(0,0)=0$ has both partial derivatives equal to $0$ at the origin, and is not even continuous there: along $y=x$ it equals $\frac12$.
## Common mistakes
- Reading $\nabla f=0$ as a minimum. It may be a maximum or a saddle.
- Forgetting that the gradient changes when variables are rescaled.
## Code
```python
import sympy as sp
x, y = sp.symbols("x y")
f = x**2 + 3*x*y
g = [sp.diff(f, v) for v in (x, y)]
print(g, [e.subs({x: 1, y: 2}) for e in g], sp.hessian(f, (x, y)))
```
## Research applications
Maximum likelihood sets the gradient of the log-likelihood to zero, and standard errors come from its Hessian.

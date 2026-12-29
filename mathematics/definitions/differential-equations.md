title: Differential equations and dynamic systems
area: Applied mathematics
exp: euler-method
refs: 
summary: Rules for change, and how to follow them forward in time.
## Intuition
Often we know how fast something changes and want to know where it goes. A cup of tea cools faster when it is hotter. That sentence is a differential equation.
## Formal definition
An initial value problem is $y'(t)=f(t,y)$ with $y(t_0)=y_0$. If $f$ is continuous and Lipschitz in $y$, a unique solution exists near $t_0$.
## Notation
- $\dot y$ or $y'$: rate of change in time.
- $y^*$ with $f(y^*)=0$: an equilibrium.
## Assumptions
The Lipschitz condition matters: without it uniqueness can fail.
## Worked example
$y'=-ky$, $y(0)=y_0$ has solution $y_0e^{-kt}$. The half-life is $\ln2/k$: with $k=0.1$ per minute, about $6.9$ minutes.
## Derivation
Separate variables: $\frac{dy}y=-k\,dt$. Integrate: $\ln|y|=-kt+C$. Exponentiate and use $y(0)=y_0$.
## Counterexample
$y'=\sqrt{|y|}$ with $y(0)=0$ has more than one solution: $y=0$ and $y=t^2/4$ for $t\ge0$. The square root is not Lipschitz at $0$.
## Common mistakes
- Trusting a numerical path without halving the step to check it.
- Using an explicit method with a large step on a fast-decaying system.
- Fitting many parameters to one short time series.
## Code
```python
from scipy.integrate import solve_ivp
import numpy as np
s = solve_ivp(lambda t, y: -0.1 * y, (0, 10), [80.0], rtol=1e-9, atol=1e-9)
print(s.y[0, -1].round(5), round(80 * np.exp(-1), 5), round(np.log(2) / 0.1, 3))
```
## Research applications
Population growth, cooling, reservoirs and economic growth models are written as differential equations.

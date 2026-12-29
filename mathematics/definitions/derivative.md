title: The derivative
area: Core mathematics
exp: secant-to-tangent
refs: 
summary: Rate of change at a point, defined as a limit of slopes.
## Intuition
Zoom in far enough on a smooth curve and it looks straight. The derivative is the slope of that line: how fast the output changes per unit of input, right there.
## Formal definition
$$f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}$$ when the limit exists and is finite.
## Notation
- $f'(x)$, $\frac{df}{dx}$: the derivative.
- $f''(x)$: the derivative of the derivative, which describes bending.
## Assumptions
The limit must be the same from both sides. Differentiable functions are continuous; the converse fails.
## Worked example
For $f(x)=x^2$ at $a=3$: $\frac{(3+h)^2-9}{h}=6+h\to6$. If $x$ is a side length in metres, area grows by about $6$ square metres per extra metre when the side is $3$.
## Derivation
**Product rule.** Write $f(x+h)g(x+h)-f(x)g(x)=[f(x+h)-f(x)]\,g(x+h)+f(x)\,[g(x+h)-g(x)]$. Divide by $h$ and let $h\to0$. Since $g$ is continuous, $g(x+h)\to g(x)$, which gives $(fg)'=f'g+fg'$.
## Counterexample
$|x|$ is continuous at $0$ but has slope $-1$ from the left and $1$ from the right, so it has no derivative there. The lasso penalty uses exactly this corner.
## Common mistakes
- Assuming $f'(a)=0$ means a maximum or minimum. For $x^3$ at $0$ it is neither.
- Forgetting units: a derivative has output units per input unit.
- Using a tiny $h$ on a computer, where rounding takes over.
## Code
```python
import sympy as sp
x = sp.symbols("x")
print(sp.diff(x**2 * sp.exp(-x), x).factor())
f = lambda t: t**2
print((f(3 + 1e-5) - f(3 - 1e-5)) / 2e-5)
```
## Research applications
Marginal effects in economics, score functions in likelihood theory and gradients in machine learning are derivatives.

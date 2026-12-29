title: Vectors, dot products and angles
area: Linear algebra
exp: joint-normal
lab: vectors
refs: 
summary: Lists of numbers with geometry attached.
## Intuition
A vector is an arrow, and also a list. One observation with five measurements is an arrow in five-dimensional space. The dot product measures how far two arrows point the same way.
## Formal definition
For $u,v\in\mathbb R^n$: $u\cdot v=\sum_iu_iv_i$ and $\|u\|=\sqrt{u\cdot u}$. For non-zero vectors, $\cos\theta=\frac{u\cdot v}{\|u\|\,\|v\|}$.
## Notation
- $u^\top v$: the dot product in matrix form.
- $u\perp v$: orthogonal, meaning $u^\top v=0$.
## Assumptions
Both vectors must have the same length. The angle is undefined if either vector is zero.
## Worked example
$u=(3,1)$, $v=(1,3)$: $u\cdot v=6$, both lengths are $\sqrt{10}$, so $\cos\theta=0.6$ and $\theta\approx53.1°$.
## Derivation
**Correlation is a cosine.** Centre two variables: $u_i=x_i-\bar x$, $v_i=y_i-\bar y$. Then $r=\frac{\sum u_iv_i}{\sqrt{\sum u_i^2\sum v_i^2}}=\cos\theta$. Since $|\cos\theta|\le1$, correlation lies between $-1$ and $1$.
## Counterexample
Orthogonal does not mean unrelated. For $x=(-1,0,1)$ and $y=x^2$ centred, the dot product is $0$, yet $y$ is a function of $x$.
## Common mistakes
- Adding vectors of different lengths.
- Computing angles without centring and calling the result a correlation.
- Using $\arccos$ for nearly parallel vectors, where it loses digits.
## Code
```python
import numpy as np
u, v = np.array([3., 1.]), np.array([1., 3.])
c = u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
print(u @ v, c, np.degrees(np.arccos(c)))
```
## Research applications
Similarity between documents, correlation between variables and residual checks in regression all use dot products.

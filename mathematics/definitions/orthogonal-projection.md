title: Orthogonal projection
area: Linear algebra
exp: extrapolation
lab: lsq
refs: 
summary: The closest point in a subspace, and the geometry behind regression.
## Intuition
Drop a perpendicular from a point to a line or plane. Where it lands is the closest point. Least squares does exactly this, with the outcome vector as the point and the predictors spanning the plane.
## Formal definition
The projection of $y$ on $\operatorname{col}(X)$ is the unique $\hat y\in\operatorname{col}(X)$ with $y-\hat y\perp\operatorname{col}(X)$. If $X$ has independent columns, $\hat y=Hy$ with $H=X(X^\top X)^{-1}X^\top$.
## Notation
- $H$: the hat matrix.
- $e=y-\hat y$: the residual vector.
- $h_{ii}$: leverage of observation $i$.
## Assumptions
The formula for $H$ needs full column rank. The projection itself always exists.
## Worked example
Project $u=(3,1)$ on $v=(1,3)$: $\frac{u\cdot v}{v\cdot v}v=\frac6{10}(1,3)=(0.6,1.8)$. The residual $(2.4,-0.8)$ is perpendicular to $v$: $2.4-2.4=0$.
## Derivation
For any $w$ in the subspace, $y-w=(y-\hat y)+(\hat y-w)$ with the two parts orthogonal. By Pythagoras $\|y-w\|^2=\|y-\hat y\|^2+\|\hat y-w\|^2\ge\|y-\hat y\|^2$, with equality only at $w=\hat y$.
## Counterexample
$P=\begin{pmatrix}1&1\\0&0\end{pmatrix}$ satisfies $P^2=P$ and is still not an orthogonal projection: it is not symmetric, and it moves points at a slant.
## Common mistakes
- Forgetting to divide by $v\cdot v$ when $v$ is not a unit vector.
- Building $H$ explicitly for large $n$. It is an $n\times n$ matrix; use QR.
## Code
```python
import numpy as np
X = np.column_stack([np.ones(5), np.arange(5.)]); y = np.array([1.1, 1.9, 3.2, 3.8, 5.1])
Q, _ = np.linalg.qr(X)
yhat = Q @ (Q.T @ y)
print(yhat.round(3), np.abs(X.T @ (y - yhat)).max() < 1e-12, round((Q**2).sum(), 6))
```
## Research applications
Fitted values, leverage, degrees of freedom and the Gauss–Markov theorem all come from this picture.

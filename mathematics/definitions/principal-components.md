title: Principal component analysis
area: Linear algebra
exp: pca-directions
lab: lsq
refs: pearson1901, hotelling1933
summary: Fewer axes that keep as much variation as possible.
## Intuition
A cloud of points often stretches in a few directions. PCA finds those directions in order, so you can describe each point with fewer numbers and lose as little spread as possible.
## Formal definition
For centred data with covariance $S$, the first component is the unit vector $v_1$ maximising $v^\top Sv$. Each later one does the same, orthogonal to those before it. They are the eigenvectors of $S$, and the variances are its eigenvalues.
## Notation
- $\lambda_k$: variance along component $k$.
- $\lambda_k/\sum_j\lambda_j$: share of variance explained.
- $z=X_cv_k$: component scores.
## Assumptions
Data are centred. Variables share units, or are standardised on purpose. Only linear structure is captured.
## Worked example
Two standardised variables with correlation $0.7$: $S=\begin{pmatrix}1&0.7\\0.7&1\end{pmatrix}$ has eigenvalues $1.7$ and $0.3$. The first component, along $(1,1)$, holds $85\%$ of the variance.
## Derivation
See the theorem page [PCA maximises variance](/theorem/pca-optimality/) for the full argument through the spectral decomposition.
## Counterexample
Points on a circle have equal variance in every direction. PCA finds nothing, though the structure is perfect.
## Common mistakes
- Mixing units: rescaling one variable changes the answer.
- Computing components on all the data before cross-validation, which leaks information.
- Giving components causal names.
## Code
```python
import numpy as np
w, V = np.linalg.eigh(np.array([[1, .7], [.7, 1]]))
print(w[::-1], (w[::-1] / w.sum()).round(3))
```
## Research applications
Used to summarise correlated measurements, to visualise high-dimensional data and to stabilise regression.

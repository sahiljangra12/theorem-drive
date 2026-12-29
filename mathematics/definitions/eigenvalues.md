title: Eigenvalues and eigenvectors
area: Linear algebra
exp: pca-directions
lab: transform
refs: 
summary: Directions a matrix stretches without turning.
## Intuition
Most vectors change direction when a matrix acts on them. Eigenvectors keep to their own line and are only scaled. The scale factor is the eigenvalue.
## Formal definition
$Av=\lambda v$ with $v\ne0$. The eigenvalues are the roots of $\det(A-\lambda I)=0$.
## Notation
- $\lambda$: eigenvalue.
- $A=Q\Lambda Q^\top$: the spectral decomposition of a symmetric matrix, with orthonormal eigenvectors in $Q$.
## Assumptions
$A$ must be square. Real symmetric matrices always have real eigenvalues and orthogonal eigenvectors. Other matrices may not.
## Worked example
$A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$: $\det(A-\lambda I)=(2-\lambda)^2-1=0$ gives $\lambda=3$ with $(1,1)$ and $\lambda=1$ with $(1,-1)$.
## Derivation
**Orthogonality for symmetric $A$.** If $Au=\lambda u$ and $Av=\mu v$, then $\lambda\,u^\top v=(Au)^\top v=u^\top Av=\mu\,u^\top v$. So $(\lambda-\mu)\,u^\top v=0$, and $\lambda\ne\mu$ forces $u\perp v$.
## Counterexample
A quarter turn has eigenvalues $\pm i$: no real direction survives. A shear has the single eigenvalue $1$ and only one eigenvector direction, so it cannot be diagonalised.
## Common mistakes
- Calling the zero vector an eigenvector.
- Comparing eigenvectors from two programs without allowing for the sign, which is arbitrary.
- Solving the characteristic polynomial numerically for large matrices.
## Code
```python
import numpy as np
w, V = np.linalg.eigh(np.array([[2., 1.], [1., 2.]]))
print(w, np.abs(V).round(4))
```
## Research applications
Principal components, stability of dynamic systems and convergence speed of gradient descent are read from eigenvalues.

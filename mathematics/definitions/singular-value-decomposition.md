title: Singular value decomposition
area: Linear algebra
exp: pca-directions
lab: transform
refs: eckart1936
summary: Every matrix is a rotation, a stretch and another rotation.
## Intuition
Any matrix turns a circle into an ellipse. The singular values are the half-lengths of the ellipse's axes. Small ones mark directions that are nearly lost.
## Formal definition
Every $A\in\mathbb R^{m\times n}$ can be written $A=U\Sigma V^\top$, with $U$ and $V$ orthogonal and $\Sigma$ diagonal with $\sigma_1\ge\sigma_2\ge\dots\ge0$.
## Notation
- $\sigma_i$: singular values.
- $u_i$, $v_i$: left and right singular vectors, with $Av_i=\sigma_iu_i$.
- $\kappa=\sigma_1/\sigma_n$: condition number.
## Assumptions
None: the decomposition exists for every real matrix. Singular values are unique; singular vectors are not.
## Worked example
$A=\begin{pmatrix}3&0\\0&-2\end{pmatrix}$ has singular values $3$ and $2$. They are never negative; the sign goes into $U$ or $V$.
## Derivation
$A^\top A$ is symmetric with eigenvalues $\lambda_i\ge0$, because $\|Av\|^2=v^\top A^\top Av\ge0$. Let $v_i$ be its orthonormal eigenvectors, $\sigma_i=\sqrt{\lambda_i}$, and $u_i=Av_i/\sigma_i$ where $\sigma_i>0$. Then $u_i^\top u_j=\frac{v_i^\top A^\top Av_j}{\sigma_i\sigma_j}=\frac{\lambda_jv_i^\top v_j}{\sigma_i\sigma_j}$, which is $1$ if $i=j$ and $0$ otherwise. Completing the $u_i$ to a basis gives $AV=U\Sigma$.
## Counterexample
Eigenvalues are not singular values. $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ has both eigenvalues $0$ and largest singular value $1$.
## Common mistakes
- Computing singular values from $A^\top A$ on a computer: that squares the condition number and loses small ones.
- Expecting identical signs from different software.
## Code
```python
import numpy as np
A = np.array([[1., 2.], [0.5, 1.]])
U, s, Vt = np.linalg.svd(A)
print(s.round(6), np.allclose(U * s @ Vt, A))
```
## Research applications
Truncating the SVD gives the best low-rank approximation (Eckart and Young), used for compression, denoising and PCA.

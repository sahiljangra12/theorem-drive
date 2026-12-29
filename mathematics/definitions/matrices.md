title: Matrices as transformations
area: Linear algebra
exp: pca-directions
lab: transform
refs: 
summary: A matrix moves space; its columns say where the axes land.
## Intuition
Multiplying by a matrix stretches, turns, flips or flattens space, keeping grid lines straight and evenly spaced. Read the columns: the first is where $(1,0)$ goes, the second where $(0,1)$ goes.
## Formal definition
For $A\in\mathbb R^{m\times n}$ and $B\in\mathbb R^{n\times p}$, $(AB)_{ij}=\sum_{k=1}^na_{ik}b_{kj}$. $T(x)=Ax$ is linear: $T(\alpha x+\beta y)=\alpha T(x)+\beta T(y)$.
## Notation
- $A^\top$: transpose, rows and columns exchanged.
- $I$: identity matrix.
- $A^{-1}$: inverse, when it exists.
- $\det A$: signed scale factor for area or volume.
## Assumptions
$AB$ needs the columns of $A$ to match the rows of $B$. Only square matrices with non-zero determinant have inverses.
## Worked example
$\begin{pmatrix}1&1\\0&1\end{pmatrix}\begin{pmatrix}1\\1.5\end{pmatrix}=\begin{pmatrix}2.5\\1.5\end{pmatrix}$. This shear slides points sideways and keeps areas, since its determinant is $1$.
## Derivation
**Why multiplication is defined this way.** Apply $B$, then $A$: $A(Bx)$ has $i$-th entry $\sum_ka_{ik}\sum_jb_{kj}x_j=\sum_j\left(\sum_ka_{ik}b_{kj}\right)x_j$. The bracket is $(AB)_{ij}$, so the product matrix performs the two steps in one.
## Counterexample
Order matters. With $A$ a quarter turn and $B$ a flip across the $x$-axis, $AB\ne BA$.
## Common mistakes
- Assuming $AB=BA$.
- Cancelling: $AB=AC$ does not give $B=C$ when $A$ is singular.
- Computing $A^{-1}b$ by forming the inverse. Solving $Ax=b$ directly is faster and more accurate.
## Code
```python
import numpy as np
A, B = np.array([[0, -1], [1, 0]]), np.array([[1, 0], [0, -1]])
print(A @ B, B @ A, sep="\n")
```
## Research applications
A dataset is a matrix. Regression, PCA and neural networks are sequences of matrix operations.

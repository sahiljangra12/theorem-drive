title: Linear maps are matrices
area: Linear algebra
proof: complete
exp: pca-directions
refs: 
summary: Every linear map between finite-dimensional coordinate spaces is multiplication by exactly one matrix.
## Statement
Let $T:\mathbb R^n\to\mathbb R^m$ satisfy $T(\alpha x+\beta y)=\alpha T(x)+\beta T(y)$ for all $x,y\in\mathbb R^n$ and $\alpha,\beta\in\mathbb R$. Then there is exactly one matrix $A\in\mathbb R^{m\times n}$ with $T(x)=Ax$ for all $x$. Its $j$-th column is $T(e_j)$.
## Assumptions
- $T$ is linear. In particular $T(0)=0$.
- The spaces are finite-dimensional and use the standard bases.
## Intuition
If you know where the axes go, linearity tells you where everything else goes, because every point is a mix of the axes.
## Notation
$e_j$ is the $j$-th standard basis vector. $x=\sum_jx_je_j$.
## Proof
**Existence.** By linearity, $T(x)=T\left(\sum_jx_je_j\right)=\sum_jx_jT(e_j)$. The right side is $Ax$, where $A$ has columns $T(e_j)$.

**Uniqueness.** If $Ax=Bx$ for all $x$, take $x=e_j$. Then the $j$-th columns of $A$ and $B$ agree, for every $j$. $\blacksquare$
## Numerical example
A quarter turn sends $e_1\to(0,1)$ and $e_2\to(-1,0)$, so $A=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ and $A(2,1)^\top=(-1,2)^\top$.
## When assumptions fail
$T(x)=x+1$ on $\mathbb R$ is a straight-line graph but not linear: $T(0)=1\ne0$. No $1\times1$ matrix represents it.
## Applications
Regression design matrices, graphics transformations and each layer of a neural network before its non-linear step.

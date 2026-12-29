title: Least squares and the normal equations
area: Statistics
proof: complete
exp: extrapolation
refs: longley1967
summary: A coefficient vector minimises squared error exactly when it solves the normal equations.
## Statement
Let $X\in\mathbb R^{n\times p}$ and $y\in\mathbb R^n$. Then $\hat\beta$ minimises $\|y-X\beta\|^2$ over $\mathbb R^p$ if and only if $X^\top X\hat\beta=X^\top y$. A minimiser always exists. It is unique if and only if $X$ has rank $p$.
## Assumptions
- Real, finite entries. No probability is involved.
## Intuition
At the best fit nothing in the columns of $X$ can explain any more of the residual: the residual is perpendicular to all of them.
## Notation
$W=\operatorname{col}(X)$. $\hat y$ is the projection of $y$ on $W$.
## Proof
As $\beta$ ranges over $\mathbb R^p$, $X\beta$ ranges over $W$. By the best approximation theorem, $\beta$ is a minimiser exactly when $X\beta=\hat y$, which holds exactly when $y-X\beta$ is orthogonal to every column of $X$. Written together, those conditions are $X^\top(y-X\beta)=0$.

**Existence.** $\hat y\in W$, so $\hat y=X\beta$ for some $\beta$.

**Uniqueness.** Two solutions of $X\beta=\hat y$ differ by a vector in $\operatorname{null}(X)$. That space is $\{0\}$ exactly when the columns are independent, that is, when the rank is $p$. $\blacksquare$
## Numerical example
For $x=0,\dots,4$ and $y=(1.1,1.9,3.2,3.8,5.1)$: $\begin{pmatrix}5&10\\10&30\end{pmatrix}\hat\beta=\begin{pmatrix}15.1\\40.1\end{pmatrix}$, so $\hat\beta=(1.04,0.99)$.
## When assumptions fail
Minimising $\sum|y_i-x_i^\top\beta|$ in place of squares gives no such linear system, and the minimiser can fail to be unique even with full rank.
## Applications
The basis of linear regression. In software, solve the problem by QR and not by forming $X^\top X$.

title: Best approximation in a subspace
area: Linear algebra
proof: complete
exp: extrapolation
refs: 
summary: The closest point of a subspace is the one with a perpendicular residual, and it is unique.
## Statement
Let $W$ be a subspace of $\mathbb R^n$ and $y\in\mathbb R^n$. There is exactly one $\hat y\in W$ with $\|y-\hat y\|\le\|y-w\|$ for all $w\in W$. It is characterised by $(y-\hat y)^\top w=0$ for all $w\in W$.
## Assumptions
- $W$ is a linear subspace of a finite-dimensional space.
- Distance is Euclidean.
## Intuition
The shortest route to a floor is straight down.
## Notation
$q_1,\dots,q_k$ is an orthonormal basis of $W$. One exists by Gram–Schmidt.
## Proof
**Existence of an orthogonal residual.** Let $\hat y=\sum_i(q_i^\top y)q_i\in W$. For each $j$, $q_j^\top(y-\hat y)=q_j^\top y-q_j^\top y=0$. So $y-\hat y$ is orthogonal to every combination of the $q_j$, that is, to all of $W$.

**It is the unique closest point.** For $w\in W$, $\hat y-w\in W$, so the cross term vanishes in $\|y-w\|^2=\|y-\hat y\|^2+\|\hat y-w\|^2$. This is at least $\|y-\hat y\|^2$, with equality only when $w=\hat y$.

**Characterisation.** If some $\tilde y\in W$ also has an orthogonal residual, the same identity with $\tilde y$ in place of $\hat y$ shows that $\tilde y$ is closest, so $\tilde y=\hat y$. $\blacksquare$
## Numerical example
$W=\operatorname{span}\{(1,3)\}$, $y=(3,1)$: $\hat y=(0.6,1.8)$ and $\|y-\hat y\|=\sqrt{6.4}\approx2.53$. The point $(1,3)\in W$ is farther away: $\sqrt8\approx2.83$.
## When assumptions fail
On a circle, which is not a subspace, the centre has infinitely many closest points.
## Applications
Least squares, conditional expectation as projection, signal filtering.

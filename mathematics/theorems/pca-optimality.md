title: PCA maximises variance
area: Linear algebra
proof: complete
exp: pca-directions
refs: hotelling1933, eckart1936
summary: The direction of largest variance is the top eigenvector of the covariance matrix.
## Statement
Let $S\in\mathbb R^{p\times p}$ be symmetric with eigenvalues $\lambda_1\ge\dots\ge\lambda_p$ and orthonormal eigenvectors $v_1,\dots,v_p$. Then $\max_{\|a\|=1}a^\top Sa=\lambda_1$, attained at $a=v_1$. Among unit vectors orthogonal to $v_1,\dots,v_{k-1}$, the maximum is $\lambda_k$, attained at $v_k$.
## Assumptions
- $S$ is symmetric. A covariance matrix is, and also has $\lambda_i\ge0$.
- The spectral theorem, which supplies the orthonormal eigenvectors.
## Intuition
Write a direction as a mix of eigenvectors. The variance is then a weighted average of the eigenvalues, and an average is largest when all the weight sits on the largest one.
## Notation
$a=\sum_ic_iv_i$, with $\sum_ic_i^2=1$. The variance of the projected data is $a^\top Sa$.
## Proof
$a^\top Sa=\sum_{i,j}c_ic_jv_i^\top Sv_j=\sum_i\lambda_ic_i^2\le\lambda_1\sum_ic_i^2=\lambda_1$, and $a=v_1$ attains it. If $a\perp v_1,\dots,v_{k-1}$ then $c_1=\dots=c_{k-1}=0$, so the sum is at most $\lambda_k$, attained at $v_k$. $\blacksquare$
## Numerical example
$S=\begin{pmatrix}1&0.7\\0.7&1\end{pmatrix}$: $\lambda_1=1.7$ along $(1,1)/\sqrt2$, which is $85\%$ of the total variance $2$.
## When assumptions fail
If $\lambda_1=\lambda_2$ the direction is not unique, and small changes in the data rotate it freely. If units change, $S$ changes and so does $v_1$.
## Applications
Dimension reduction, index construction and whitening.

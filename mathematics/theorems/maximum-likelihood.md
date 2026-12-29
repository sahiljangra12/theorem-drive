title: The likelihood is maximised, on average, at the truth
area: Statistics
proof: complete
exp: bayesian-updating
refs: fisher1922
summary: The principle behind maximum likelihood, through the information inequality.
## Statement
Let $X$ be discrete with mass function $p(x;\theta_0)$, and let $p(\cdot\,;\theta)$ be another member of the model. If $E_{\theta_0}|\ln p(X;\theta_0)|<\infty$, then
$$E_{\theta_0}[\ln p(X;\theta)]\le E_{\theta_0}[\ln p(X;\theta_0)],$$
with equality if and only if the two mass functions are identical.
## Assumptions
- The model contains the true distribution.
- The expected value on the right is finite. The left side may be $-\infty$.
- This is a statement about the expected log-likelihood. Consistency of the estimator needs more conditions, which we do not prove here.
## Intuition
No other member of the model explains typical data better than the one that produced them.
## Notation
$E_{\theta_0}$ averages over data from the true model. $S=\{x:p(x;\theta_0)>0\}$.
## Proof
Use $\ln t\le t-1$ for $t>0$, with equality only at $t=1$, and read $\ln0$ as $-\infty$. Then
$$E_{\theta_0}\left[\ln\frac{p(X;\theta)}{p(X;\theta_0)}\right]\le E_{\theta_0}\left[\frac{p(X;\theta)}{p(X;\theta_0)}-1\right]=\sum_{x\in S}p(x;\theta)-1\le0.$$
Equality throughout forces $p(x;\theta)=p(x;\theta_0)$ for all $x\in S$. Then the total over $S$ is $1$, so both are $0$ outside $S$. $\blacksquare$
## Numerical example
For $k$ successes in $n$ trials, $\ell(p)=k\ln p+(n-k)\ln(1-p)$. Setting $\ell'(p)=\frac kp-\frac{n-k}{1-p}=0$ gives $\hat p=k/n$. With $7$ of $20$, $\hat p=0.35$.
## When assumptions fail
If the model is wrong, the estimator heads toward the member closest to the truth in this sense, which may be far away. In a mixture of normals the likelihood is unbounded, and no maximum exists.
## Applications
Logistic and Poisson regression, survival models and most parametric estimation.

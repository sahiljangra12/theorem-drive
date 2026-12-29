title: Gauss–Markov theorem
area: Statistics
proof: complete
exp: collinearity
refs: 
summary: Among linear unbiased estimators, least squares has the smallest variance.
## Statement
Let $y=X\beta+\varepsilon$ with $X$ fixed and of full column rank, $E(\varepsilon)=0$ and $\mathrm{Var}(\varepsilon)=\sigma^2I$. If $\tilde\beta=Cy$ satisfies $E(\tilde\beta)=\beta$ for every $\beta$, then $\mathrm{Var}(\tilde\beta)-\mathrm{Var}(\hat\beta)$ is positive semidefinite, where $\hat\beta=(X^\top X)^{-1}X^\top y$.
## Assumptions
- The mean is linear in $\beta$ and correctly specified.
- Errors have equal variance and are uncorrelated.
- $X$ is fixed (or we condition on it) with full column rank.
- Normality is **not** needed.
## Intuition
Any other linear unbiased rule equals least squares plus extra noise that is uncorrelated with it.
## Notation
$A=(X^\top X)^{-1}X^\top$, so $\hat\beta=Ay$. $D=C-A$.
## Proof
Unbiasedness means $CX\beta=\beta$ for all $\beta$, so $CX=I$. Since $AX=I$ too, $DX=0$. Now
$$\mathrm{Var}(\tilde\beta)=\sigma^2CC^\top=\sigma^2(A+D)(A+D)^\top=\sigma^2(AA^\top+AD^\top+DA^\top+DD^\top).$$
Here $DA^\top=DX(X^\top X)^{-1}=0$, and $AD^\top$ is its transpose, so also $0$. Hence $\mathrm{Var}(\tilde\beta)=\mathrm{Var}(\hat\beta)+\sigma^2DD^\top$, and $DD^\top$ is positive semidefinite because $z^\top DD^\top z=\|D^\top z\|^2\ge0$. $\blacksquare$
## Numerical example
Estimate a slope with $x=0,1,2,3,4$. Least squares has variance $\sigma^2/10$. Using only the end points, $(y_5-y_1)/4$ is also unbiased, with variance $\sigma^2/8$.
## When assumptions fail
With unequal variances, weighted least squares does better. With heavy-tailed errors, non-linear estimators such as the median can do better. Biased estimators such as ridge can have smaller mean squared error.
## Applications
The reason least squares is the default. "Best" here is a narrow word: linear, unbiased, minimum variance.

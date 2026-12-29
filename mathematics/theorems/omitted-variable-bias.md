title: Omitted variable bias
area: Causal inference
proof: complete
exp: omitted-variable
refs: 
summary: What a regression coefficient picks up when a relevant variable is left out.
## Statement
Suppose $Y=\alpha+\beta X+\gamma Z+\varepsilon$ with $\mathrm{Cov}(X,\varepsilon)=0$, finite variances and $\mathrm{Var}(X)>0$. The population slope from regressing $Y$ on $X$ alone is
$$\beta_{\text{short}}=\frac{\mathrm{Cov}(X,Y)}{\mathrm{Var}(X)}=\beta+\gamma\,\frac{\mathrm{Cov}(X,Z)}{\mathrm{Var}(X)}.$$
## Assumptions
- The long equation holds, with $\varepsilon$ uncorrelated with $X$.
- $\beta$ has a causal meaning only if the long equation does. The algebra alone does not supply one.
## Intuition
Whatever $Z$ does to $Y$ is credited to $X$, in proportion to how well $X$ predicts $Z$.
## Notation
$\gamma$: effect of $Z$ on $Y$. $\delta=\mathrm{Cov}(X,Z)/\mathrm{Var}(X)$: slope of $Z$ on $X$.
## Proof
Covariance is linear in each argument: $\mathrm{Cov}(X,Y)=\beta\,\mathrm{Var}(X)+\gamma\,\mathrm{Cov}(X,Z)+\mathrm{Cov}(X,\varepsilon)$. The last term is $0$. Divide by $\mathrm{Var}(X)$. $\blacksquare$
## Numerical example
$X=Z+u$ with independent standard normal $Z$ and $u$, $\beta=0.5$, $\gamma=1$: the short slope is $0.5+1\cdot\frac12=1$, twice the truth.
## When assumptions fail
With several omitted variables the biases add up and can cancel, so adding one missing variable can make the estimate worse. The bias does not shrink with sample size.
## Applications
Signing the likely bias in observational studies: multiply the sign of $\gamma$ by the sign of $\delta$.

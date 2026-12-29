title: Bias amplification in a linear model
area: Causal inference
proof: complete
exp: bias-amplification
refs: myers2011
summary: Exactly when adjusting for a pre-treatment variable increases confounding bias.
## Statement
Let $Z,U,e,v$ be independent with mean $0$ and variance $1$. Let $X=aZ+bU+e$ and $Y=\beta X+dZ+cU+v$, with $U$ unmeasured. The population bias for $\beta$ is $\frac{bc+ad}{a^2+b^2+1}$ when $Y$ is regressed on $X$, and $\frac{bc}{b^2+1}$ when it is regressed on $X$ and $Z$. For $a>0$ and $b,c,d\ge0$, adjusting for $Z$ increases the absolute bias if and only if $d<\frac{abc}{b^2+1}$.
## Assumptions
- Linear equations, unit variances and independence as stated.
- Non-negative coefficients for the final comparison.
## Intuition
$Z$ supplies variation in $X$ that has nothing to do with $U$. Holding $Z$ fixed throws that clean variation away, so the confounded part becomes a larger share of what is left.
## Notation
$a$: effect of $Z$ on $X$. $d$: direct effect of $Z$ on $Y$. $b,c$: effects of $U$.
## Proof
**Without $Z$.** $\mathrm{Var}(X)=a^2+b^2+1$ and $\mathrm{Cov}(X,dZ+cU+v)=ad+bc$. The bias is their ratio.

**With $Z$.** By the Frisch–Waugh–Lovell result, the coefficient on $X$ equals the slope of $Y$ on the part of $X$ not explained by $Z$, namely $\tilde X=bU+e$. $\mathrm{Var}(\tilde X)=b^2+1$, and $\mathrm{Cov}(\tilde X,Y)=\beta\,\mathrm{Var}(\tilde X)+bc$. The bias is $\frac{bc}{b^2+1}$.

**Comparison.** All quantities are non-negative. $\frac{bc+ad}{a^2+b^2+1}<\frac{bc}{b^2+1}$ is equivalent to $(bc+ad)(b^2+1)<bc(a^2+b^2+1)$, that is $ad(b^2+1)<a^2bc$. Divide by $a(b^2+1)>0$. $\blacksquare$
## Numerical example
$a=2$, $b=c=0.7$, $d=0$: bias is $0.089$ without $Z$ and $0.329$ with it. Working paper TD-2026-02 confirms both by simulation.
## When assumptions fail
If $Z$ is a strong confounder, $d>\frac{abc}{b^2+1}$, adjusting helps. In non-linear models or with mixed signs the comparison can change.
## Applications
A caution against adjusting for everything that predicts treatment.

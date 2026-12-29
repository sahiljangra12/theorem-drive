title: Bias–variance decomposition
area: Statistical learning
proof: complete
exp: bias-variance
refs: geman1992
summary: Expected squared prediction error splits into noise, squared bias and variance.
## Statement
Let $Y=f(x)+\varepsilon$ at a fixed point $x$, with $E(\varepsilon)=0$ and $\mathrm{Var}(\varepsilon)=\sigma^2$. Let $\hat f(x)$ be computed from training data independent of $\varepsilon$, with finite variance. Then
$$E\left[(Y-\hat f(x))^2\right]=\sigma^2+\left(E\hat f(x)-f(x)\right)^2+\mathrm{Var}(\hat f(x)).$$
## Assumptions
- Squared-error loss.
- The new error $\varepsilon$ is independent of the training data.
- $\hat f(x)$ has finite variance.
## Intuition
You can miss because the target moves (noise), because you aim at the wrong spot (bias), or because your hand shakes (variance).
## Notation
$m=E\hat f(x)$, averaging over training sets.
## Proof
Write $Y-\hat f=\varepsilon+(f-m)+(m-\hat f)$. Square and take expectations. The squared terms give $\sigma^2$, $(f-m)^2$ and $\mathrm{Var}(\hat f)$. The cross terms vanish:
- $E[\varepsilon(f-m)]=(f-m)E(\varepsilon)=0$.
- $E[\varepsilon(m-\hat f)]=E(\varepsilon)\,E(m-\hat f)=0$ by independence.
- $E[(f-m)(m-\hat f)]=(f-m)(m-m)=0$. $\blacksquare$
## Numerical example
Estimate $\mu=2$ by $0.8\bar X$ with $\sigma^2=4$, $n=10$. Bias $=-0.4$, variance $=0.64\cdot0.4=0.256$, error in estimating $\mu$: $0.16+0.256=0.416$. For $\bar X$ itself it is $0.4$. Shrinking to $0.9\bar X$ gives $0.04+0.324=0.364$, better than the unbiased estimator.
## When assumptions fail
If the "test" point was used in training, $\varepsilon$ and $\hat f$ are dependent and the second cross term does not vanish. That is why training error is too low. For classification error the split does not take this additive form.
## Applications
Explains overfitting, and why ridge, averaging and early stopping can help.

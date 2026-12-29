title: Jensen's inequality
area: Probability
proof: complete
exp: expected-value-game
refs: jensen1906
summary: For a convex function, the function of the average is at most the average of the function.
## Statement
Let $f:\mathbb R\to\mathbb R$ be convex, with $E|X|<\infty$ and $E|f(X)|<\infty$. Then $f(E(X))\le E(f(X))$.
## Assumptions
- $f$ is convex on an interval that contains every value of $X$.
- Both expected values exist.
## Intuition
A convex curve lies above its tangent lines. Averaging a quantity that is above a line gives at least the line's value at the average.
## Notation
$\mu=E(X)$. $m$ is the slope of a supporting line at $\mu$.
## Proof
Because $f$ is convex, difference quotients from the left of $\mu$ never exceed those from the right. So there is a number $m$ between them, and $f(x)\ge f(\mu)+m(x-\mu)$ for every $x$. Put $x=X$ and take expectations: $E(f(X))\ge f(\mu)+m\,E(X-\mu)=f(\mu)$. $\blacksquare$
## Numerical example
$X$ is $1$ or $3$ with equal chance and $f(x)=x^2$. $f(E X)=4$ and $E f(X)=5$.
## When assumptions fail
For concave $f$ the inequality reverses: $E(\ln X)\le\ln E(X)$. For $f(x)=x^3$, which is neither, it can go either way.
## Applications
Averages of logs understate logs of averages. Used in risk aversion, information theory and the EM algorithm.

title: Convergence of gradient descent
area: Optimization
proof: complete
exp: learning-rate
refs: 
summary: For smooth convex functions, the gap to the minimum shrinks at least as fast as 1/k.
## Statement
Let $f:\mathbb R^p\to\mathbb R$ be convex and differentiable, with $\|\nabla f(x)-\nabla f(y)\|\le L\|x-y\|$, and let $x^*$ be a minimiser. With $x_{k+1}=x_k-\frac1L\nabla f(x_k)$,
$$f(x_k)-f(x^*)\le\frac{L\|x_0-x^*\|^2}{2k}\qquad(k\ge1).$$
## Assumptions
- Convexity.
- $L$-Lipschitz gradient.
- A minimiser exists.
- Fixed step $1/L$ and exact gradients.
## Intuition
Each step is guaranteed to lower $f$ by an amount tied to the slope. By convexity a small slope means you are nearly done.
## Notation
$g_k=\nabla f(x_k)$. $d_k=\|x_k-x^*\|$.
## Proof
**Step 1, descent.** From the Lipschitz condition, $f(y)\le f(x)+\nabla f(x)^\top(y-x)+\frac L2\|y-x\|^2$: write $f(y)-f(x)$ as $\int_0^1\nabla f(x+t(y-x))^\top(y-x)\,dt$, subtract $\nabla f(x)^\top(y-x)$, and bound the rest by $\int_0^1Lt\|y-x\|^2dt$. With $y=x_{k+1}$ this gives $f(x_{k+1})\le f(x_k)-\frac1{2L}\|g_k\|^2$.

**Step 2, convexity.** $f(x_k)\le f(x^*)+g_k^\top(x_k-x^*)$. Combine with Step 1:
$$f(x_{k+1})-f(x^*)\le g_k^\top(x_k-x^*)-\frac1{2L}\|g_k\|^2=\frac L2\left(d_k^2-d_{k+1}^2\right),$$
where the equality follows by expanding $d_{k+1}^2=\|x_k-x^*-\frac1Lg_k\|^2$.

**Step 3, sum.** Adding over steps $0,\dots,k-1$, the right side telescopes to at most $\frac L2d_0^2$. By Step 1 the values $f(x_i)$ never increase, so the last gap is at most the average: $k\,(f(x_k)-f(x^*))\le\frac L2d_0^2$. $\blacksquare$
## Numerical example
$f(x)=\frac12(x_1^2+25x_2^2)$ has $L=25$. From $(-3.6,1.2)$, $d_0^2=14.4$, so after $100$ steps the gap is at most $\frac{25\cdot14.4}{200}=1.8$. The actual gap, $\frac12(3.6\cdot0.96^{100})^2\approx0.0018$, is far smaller because this $f$ is strongly convex.
## When assumptions fail
Without convexity the method may stop at a saddle. With a step above $2/L$ it can diverge even on a parabola. For $f(x)=e^x$ no minimiser exists, and the bound has no $x^*$ to refer to.
## Applications
Sets safe step sizes and explains why scaling variables speeds up training.

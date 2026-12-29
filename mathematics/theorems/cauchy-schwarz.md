title: Cauchy–Schwarz inequality
area: Linear algebra
proof: complete
exp: joint-normal
refs: 
formal: cauchy_schwarz_two
summary: A dot product is never larger than the product of the lengths.
## Statement
For all $u,v\in\mathbb R^n$, $|u^\top v|\le\|u\|\,\|v\|$. Equality holds if and only if one vector is a multiple of the other.
## Assumptions
- Real vectors of the same finite length. The same argument works in any real inner product space.
## Intuition
The shadow of one arrow on another cannot be longer than the arrow.
## Notation
$\|u\|=\sqrt{u^\top u}$.
## Proof
If $v=0$ both sides are $0$ and $v=0\cdot u$. Otherwise let $c=\frac{u^\top v}{\|v\|^2}$. Then
$$0\le\|u-cv\|^2=\|u\|^2-2c\,u^\top v+c^2\|v\|^2=\|u\|^2-\frac{(u^\top v)^2}{\|v\|^2}.$$
Rearranging gives $(u^\top v)^2\le\|u\|^2\|v\|^2$. Equality holds exactly when $u-cv=0$. $\blacksquare$

The two-dimensional case with integer entries is also checked in Lean, through Lagrange's identity.
## Numerical example
$u=(3,1)$, $v=(1,3)$: $6\le\sqrt{10}\sqrt{10}=10$.
## When assumptions fail
With a "product" that can be negative on $u=v$, such as $u_1v_1-u_2v_2$, it fails. Take $u=(2,1)$ and $v=(1,2)$: the product is $0$, while $u$ with itself gives $3$ and $v$ with itself gives $-3$, so the right side is not even real.
## Applications
Correlation lies in $[-1,1]$; the gradient is the steepest direction; bounds on covariance.

title: Linear independence, basis and rank
area: Linear algebra
exp: collinearity
lab: transform
refs: 
summary: How many genuinely different directions a set of vectors contains.
## Intuition
If one column can be built from the others, it adds no new direction. Rank counts the directions that are really there. A regression cannot separate the effects of columns that say the same thing.
## Formal definition
$v_1,\dots,v_k$ are linearly independent if $c_1v_1+\dots+c_kv_k=0$ forces every $c_i=0$. The rank of $A$ is the largest number of independent columns. A basis of a space is an independent set that spans it; its size is the dimension.
## Notation
- $\operatorname{span}\{v_i\}$: all linear combinations.
- $\operatorname{col}(A)$, $\operatorname{null}(A)$: column space and null space.
## Assumptions
Exact rank is a statement about exact numbers. With measured data we use numerical rank: singular values above a stated tolerance.
## Worked example
Columns $(1,1,1)$, $(1,0,0)$ and $(0,1,1)$: the first is the sum of the other two, so the rank is $2$.
## Derivation
**Rank–nullity.** Take a basis of $\operatorname{null}(A)$ with $k$ vectors and extend it to a basis of $\mathbb R^n$ with $n-k$ more. $A$ sends the first group to $0$. The images of the rest span $\operatorname{col}(A)$ and are independent: a vanishing combination of them would come from a null vector outside the span of the first group. So $\operatorname{rank}(A)+\dim\operatorname{null}(A)=n$.
## Counterexample
Pairwise independence is not enough: $(1,0)$, $(0,1)$ and $(1,1)$ are independent in pairs but not together.
## Common mistakes
- The dummy variable trap: an intercept plus an indicator for every category.
- Judging rank by a small determinant. $0.01\,I$ in ten dimensions has determinant $10^{-20}$ and full rank.
## Code
```python
import numpy as np
A = np.array([[1, 1, 0], [1, 0, 1], [1, 0, 1]])
print(np.linalg.matrix_rank(A), np.linalg.svd(A)[1].round(6))
```
## Research applications
When a design matrix loses rank, some coefficients are not identified. Our regression lab reports them as not estimable, as R does.

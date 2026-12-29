title: Confounding
area: Causal inference
exp: omitted-variable
refs: rubin1974, holland1986, pearl1995
summary: When a common cause makes two things move together.
## Intuition
Ice cream sales and swimming accidents rise together because summer drives both. Banning ice cream would save nobody. A confounder is a cause of both the exposure and the outcome.
## Formal definition
Let $Y(1)$ and $Y(0)$ be the outcomes a unit would have with and without treatment $D$. There is no confounding given $X$ if $(Y(0),Y(1))\perp D\mid X$ and $0<P(D=1\mid X)<1$. The average effect is then $E\{E[Y\mid D=1,X]-E[Y\mid D=0,X]\}$.
## Notation
- $Y(d)$: potential outcome under treatment $d$.
- $\mathrm{ATE}=E[Y(1)-Y(0)]$.
- $X\leftarrow Z\rightarrow Y$: a back-door path through $Z$.
## Assumptions
One version of treatment and no interference between units; no unmeasured confounding; overlap. The data cannot confirm the second.
## Worked example
In our simulated training data the true effect is $1.5$. The raw difference is $5.39$. Adjusting for education and age gives $2.56$. Adding motivation gives $1.79$, within $1.3$ standard errors of the truth.
## Derivation
$E[Y\mid D=1]-E[Y\mid D=0]=\underbrace{E[Y(1)-Y(0)\mid D=1]}_{\text{effect on the treated}}+\underbrace{E[Y(0)\mid D=1]-E[Y(0)\mid D=0]}_{\text{selection bias}}$. Add and subtract $E[Y(0)\mid D=1]$ to see it. Randomisation makes the second term zero in expectation.
## Counterexample
Adjusting for more is not always safer. Controlling for a common effect of exposure and outcome creates an association where none exists.
## Common mistakes
- Choosing controls by p-value.
- Adjusting for something the treatment changed.
- Writing "effect" for a regression coefficient without an argument for the assumptions.
## Code
```python
import pandas as pd, numpy as np
d = pd.read_csv("public/datasets/training-program.csv")
b = lambda *c: np.linalg.lstsq(np.column_stack([np.ones(len(d)), d.training, *[d[k] for k in c]]), d.wage, rcond=None)[0][1]
print(round(b(), 2), round(b("education", "age"), 2), round(b("education", "age", "motivation"), 2))
```
## Research applications
Every observational study of a policy or treatment has to answer the question: what else differed between the groups?

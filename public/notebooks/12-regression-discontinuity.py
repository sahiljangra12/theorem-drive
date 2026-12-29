# # A cutoff as a natural experiment
# 
# **Research question.** What is the effect of the scholarship for applicants at the 60-point cutoff?
# 
# **Learning objective.** Fit local linear regressions and show how the answer depends on bandwidth.
# 
# **Required packages.** numpy, pandas, matplotlib
# 
# **Dataset.** Simulated scholarship with a score cutoff. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `id`: Applicant identifier (0 missing)
# - `score`: Admission score, 0–100 (the running variable) (0 missing)
# - `scholarship`: 1 = awarded (0 missing)
# - `gpa`: Later grade average (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/scholarship-cutoff.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# The rule must be sharp.

assert ((df.score >= 60) == (df.scholarship == 1)).all(); s = df.score-60

# ## Exploratory analysis

b = np.arange(-60, 41, 4); m = df.groupby(pd.cut(s, b, right=False), observed=True).gpa.mean(); plt.scatter([i.mid for i in m.index], m); plt.axvline(0, color="k", lw=.7, ls=":"); plt.xlabel("score minus 60"); plt.ylabel("mean GPA in bin"); plt.show()

# ## Statistical reasoning
# 
# If GPA would vary smoothly in the score without the award, the jump at the cutoff is the effect for applicants at the cutoff.
# 
# ## Model estimation
# 
# Triangular kernel, separate slopes on each side, HC1 standard errors.

def rd(h):
    k = np.clip(1-abs(s)/h, 0, None).to_numpy(); i = k > 0; w = k[i]; x = s[i].to_numpy(); t = (x >= 0)*1.; X = np.column_stack([np.ones(i.sum()), t, x, t*x]); y = df.gpa[i].to_numpy()
    B = np.linalg.inv(X.T@(w[:, None]*X)); c = B@(X.T@(w*y)); e = y-X@c; n = i.sum(); V = B@((X*(w*e)[:, None]).T@(X*(w*e)[:, None]))@B*n/(n-4); return c[1], V[1, 1]**.5, n
hs = [5, 10, 15, 20, 30, 40]; R_ = [rd(h) for h in hs]

# ## Diagnostics
# 
# Bandwidth sensitivity, and a check that applicants do not bunch just above the cutoff.

plt.errorbar(hs, [r[0] for r in R_], [1.96*r[1] for r in R_], fmt="o"); plt.axhline(.25, color="C1", ls="--", lw=1, label="true effect"); plt.xlabel("bandwidth"); plt.ylabel("estimated jump"); plt.legend(); plt.show()
result = dict(h10=R_[1][0], se10=R_[1][1], h20=R_[3][0], se20=R_[3][1], h40=R_[5][0], se40=R_[5][1], below=int(((s >= -5) & (s < 0)).sum()), above=int(((s >= 0) & (s < 5)).sum()))
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# With a bandwidth of 20 the jump is 0.324 (SE 0.075); with 10 it is 0.387 (SE 0.111); with 40 it is 0.265 (SE 0.055). The truth is 0.25. 38 applicants scored within 5 points below the cutoff and 39 within 5 points above, which gives no sign of bunching in this simulated file.

# ## Limitations
# 
# - The estimate speaks for applicants near 60 only.
# - A real analysis needs a principled bandwidth and bias-corrected intervals.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `12-regression-discontinuity.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

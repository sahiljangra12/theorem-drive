# # Which interval for a proportion keeps its promise?
# 
# **Research question.** How often do Wald, Wilson and Clopper–Pearson 95% intervals contain the true proportion?
# 
# **Learning objective.** Compute coverage exactly, without simulation.
# 
# **Required packages.** numpy, pandas, matplotlib, scipy, statsmodels
# 
# **Dataset.** Simulated in this notebook.
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - Data are generated inside the notebook. The generating process is stated in the code.

# ## Data loading
# 
# No sample is needed: we sum exact binomial probabilities.

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
from scipy import stats
from statsmodels.stats.proportion import proportion_confint
n = 30; p = np.linspace(.01, .99, 393); k = np.arange(n+1)

# ## Cleaning
# 
# None needed.
# 
# ## Statistical reasoning
# 
# $C(p)=\sum_k \mathbf 1\{L(k)\le p\le U(k)\}\binom nk p^k(1-p)^{n-k}$.
# 
# ## Model estimation

def coverage(method):
    lo, hi = proportion_confint(k, n, method=method)
    inside = (lo[:, None] <= p) & (p <= hi[:, None])
    return (inside*stats.binom.pmf(k[:, None], n, p)).sum(0)
cov = {m: coverage(m) for m in ("normal", "wilson", "beta")}

# ## Exploratory analysis

for (m, c), lab in zip(cov.items(), ("Wald", "Wilson", "Clopper–Pearson")): plt.plot(p, c, lw=1.1, label=lab)
plt.axhline(.95, color="k", lw=.8, ls="--"); plt.ylim(.6, 1.005); plt.xlabel("true p"); plt.ylabel("coverage"); plt.title("Exact coverage of 95% intervals, n = 30"); plt.legend(); plt.show()

# ## Diagnostics

result = dict(wald_mean=cov["normal"].mean(), wald_min=cov["normal"].min(), wilson_mean=cov["wilson"].mean(), wilson_min=cov["wilson"].min(), cp_min=cov["beta"].min())
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# Averaged over p, Wald covers 88.9% and falls as low as 26.0% near the ends. Wilson averages 95.3%, with a low of 90.3%. Clopper–Pearson never falls below 95.1%: it is safe and wider.

# ## Limitations
# 
# - Results are for n = 30 only.
# - The average gives every p equal weight, which is a choice.
# - The curve is jagged because a binomial count is discrete.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `02-interval-coverage.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

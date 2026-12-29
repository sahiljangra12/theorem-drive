# # Why averages settle down and look normal
# 
# **Research question.** How fast does the spread of a sample mean shrink, and when does its distribution look normal?
# 
# **Learning objective.** Separate the law of large numbers from the central limit theorem.
# 
# **Required packages.** numpy, pandas, matplotlib, scipy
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
# We generate exponential data with mean 1 and SD 1. This law is strongly skewed.

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
rng = np.random.default_rng(1)
sizes = [2, 10, 50, 250]
means = {n: rng.exponential(1, (20000, n)).mean(axis=1) for n in sizes}

# ## Cleaning
# 
# Nothing to clean: we check for impossible values anyway.

assert all((m > 0).all() and np.isfinite(m).all() for m in means.values())

# ## Exploratory analysis

fig, ax = plt.subplots(1, 4, figsize=(9, 2.4), sharey=False)
for a, n in zip(ax, sizes):
    a.hist(means[n], bins=50, density=True); a.set_title(f"n = {n}"); a.set_yticks([])
fig.suptitle("Means of n exponential values", y=1.04); plt.show()

# ## Statistical reasoning
# 
# Theory gives $\mathrm{SD}(\bar X)=\sigma/\sqrt n$ and skewness $2/\sqrt n$ for exponential data.
# 
# ## Model estimation

from scipy import stats
tab = pd.DataFrame({"n": sizes, "sd_simulated": [means[n].std(ddof=1) for n in sizes], "sd_theory": [n**-.5 for n in sizes], "skew_simulated": [stats.skew(means[n]) for n in sizes], "skew_theory": [2*n**-.5 for n in sizes]})
tab.round(4)

# ## Diagnostics
# 
# Compare the largest relative gap in the SD with its Monte Carlo error, which is about 0.5% for 20,000 replicates.

gap = (tab.sd_simulated/tab.sd_theory-1).abs().max()
result = dict(sd10=tab.sd_simulated[1], sd250=tab.sd_simulated[3], skew10=tab.skew_simulated[1], maxgap=gap)
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The simulated SD of the mean is 0.316 at n = 10 and 0.0638 at n = 250, against theory values 0.316 and 0.0632. Skewness is still 0.66 at n = 10, so the distribution is concentrated long before it is symmetric. The first fact is the law of large numbers at work; the second is the central limit theorem.

# ## Limitations
# 
# - A simulation illustrates these theorems. It does not prove them.
# - Exponential data have finite variance. For laws without a mean, such as the Cauchy, averages do not settle at all.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `01-sampling-means.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

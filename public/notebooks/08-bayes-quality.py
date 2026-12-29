# # Updating beliefs about a production mean
# 
# **Research question.** How sure can we be that recent parts exceed 10.03 mm, and how much does the prior matter?
# 
# **Learning objective.** Use a conjugate normal model and test prior sensitivity.
# 
# **Required packages.** numpy, pandas, matplotlib, scipy
# 
# **Dataset.** Simulated production line with a shift. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `batch`: Batch number, in time order (0 missing)
# - `item`: Part within batch (0 missing)
# - `diameter_mm`: Measured diameter, mm (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/quality-control.csv")
print(df.shape)
df.head()

# ## Cleaning

recent = df[df.batch > 36].diameter_mm.to_numpy(); print(len(recent), "parts from the last four batches"); sigma = .05

# ## Exploratory analysis

b = df.groupby("batch").diameter_mm.mean(); plt.plot(b, "o-", ms=3); plt.axhline(10, color="k", lw=.7); plt.xlabel("batch"); plt.ylabel("mean diameter, mm"); plt.show()

# ## Statistical reasoning
# 
# With known $\sigma$ and prior $\mu\sim N(m_0,s_0^2)$, precision adds: $1/s_1^2=1/s_0^2+n/\sigma^2$, and $m_1$ is the precision-weighted average of $m_0$ and $\bar x$.
# 
# ## Model estimation

from scipy import stats
def post(m0, s0):
    n, xb = len(recent), recent.mean(); v = 1/(1/s0**2+n/sigma**2); return v*(m0/s0**2+n*xb/sigma**2), v**.5
priors = {"firm: N(10, 0.005²)": (10, .005), "moderate: N(10, 0.02²)": (10, .02), "vague: N(10, 1²)": (10, 1)}

# ## Diagnostics
# 
# Prior sensitivity.

x = np.linspace(9.98, 10.1, 400); out = {}
for k, q in priors.items():
    m, s = post(*q); out[k] = (m, s, stats.norm.sf(10.03, m, s)); plt.plot(x, stats.norm.pdf(x, m, s), label=k)
plt.axvline(10.03, color="k", lw=.7, ls=":"); plt.legend(fontsize=7); plt.xlabel("mean diameter, mm"); plt.show()
v = list(out.values()); result = dict(firm_mean=v[0][0], firm_p=v[0][2], moderate_mean=v[1][0], moderate_p=v[1][2], vague_mean=v[2][0], vague_p=v[2][2])
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# P(μ > 10.03) is 0.00002 under the firm prior, 0.987 under the moderate one and 1.000 under the vague one. The posterior means are 10.011, 10.052 and 10.068 mm. With 20 parts, a firm belief in 10.00 mm still changes the answer, so the prior has to be stated and defended.

# ## Limitations
# 
# - σ is treated as known, which a real process would not grant.
# - The window of the last four batches was chosen for teaching.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `08-bayes-quality.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

# # Difference-in-differences with an event study
# 
# **Research question.** What was the effect of the 2015 policy on adopting cities?
# 
# **Learning objective.** Estimate a two-way fixed-effects model and read an event study honestly.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Simulated city panel for difference-in-differences. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `city`: City identifier (0 missing)
# - `year`: Year label (0 missing)
# - `ever_treated`: 1 = adopts the policy at some point (0 missing)
# - `policy`: 1 = policy in force (0 missing)
# - `pollution`: Pollution index (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/policy-panel.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# Confirm a balanced panel and one adoption date.

assert (df.groupby("city").size() == 10).all(); assert df[df.policy == 1].groupby("city").year.min().nunique() == 1

# ## Exploratory analysis

df.pivot_table(index="year", columns="ever_treated", values="pollution").rename(columns={0: "never adopt", 1: "adopt in 2015"}).plot(marker="o"); plt.axvline(2014.5, color="k", lw=.7, ls=":"); plt.ylabel("mean pollution"); plt.show()

# ## Statistical reasoning
# 
# $\hat\tau=(\bar Y_{1,\text{post}}-\bar Y_{1,\text{pre}})-(\bar Y_{0,\text{post}}-\bar Y_{0,\text{pre}})$. It equals the effect on adopters if both groups would have changed equally without the policy.
# 
# ## Model estimation

import statsmodels.formula.api as smf
m = smf.ols("pollution ~ policy + C(city) + C(year)", df).fit(cov_type="cluster", cov_kwds={"groups": df.city})
g = df.assign(post=df.year >= 2015).groupby(["ever_treated", "post"]).pollution.mean(); did = (g[1, True]-g[1, False])-(g[0, True]-g[0, False])

# ## Diagnostics
# 
# Event study relative to 2014.

e = df.copy()
for y in range(2010, 2020):
    if y != 2014: e[f"d{y}"] = ((e.year == y) & (e.ever_treated == 1)).astype(int)
ev = smf.ols("pollution ~ C(city) + C(year) + "+" + ".join(f"d{y}" for y in range(2010, 2020) if y != 2014), e).fit(cov_type="cluster", cov_kwds={"groups": e.city})
yr = [y for y in range(2010, 2020) if y != 2014]; b = [ev.params[f"d{y}"] for y in yr]; s = [1.96*ev.bse[f"d{y}"] for y in yr]
plt.errorbar(yr, b, s, fmt="o"); plt.axhline(0, color="k", lw=.7); plt.axhline(-3, color="C1", ls="--", lw=1, label="true effect"); plt.legend(); plt.ylabel("difference relative to 2014"); plt.show()
result = dict(did=did, twfe=m.params["policy"], se=m.bse["policy"], pre2010=ev.params["d2010"], post2019=ev.params["d2019"])
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The four-means estimate is -3.39 and the fixed-effects estimate is -3.39 (city-clustered SE 0.25); they agree because the panel is balanced and adoption happens once. The truth is −3. The 2010 lead is -0.08. Small leads are compatible with parallel trends; they cannot show what would have happened after 2015.

# ## Limitations
# 
# - Adoption at a single date. With staggered dates and changing effects, this regression can weight comparisons badly.
# - 24 treated and 36 untreated clusters. With few clusters, use a wild cluster bootstrap.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `06-difference-in-differences.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

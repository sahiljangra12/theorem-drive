# # Recovering a known effect from self-selected data
# 
# **Research question.** Which adjustments recover the true training effect of 1.5?
# 
# **Learning objective.** See omitted variable bias when the truth is known.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Simulated job-training study with self-selection. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `id`: Person identifier (0 missing)
# - `age`: Age in years (0 missing)
# - `education`: Years of schooling (0 missing)
# - `motivation`: Motivation score. In real data this would be unmeasured. (0 missing)
# - `training`: 1 = enrolled (0 missing)
# - `wage`: Hourly wage after the program (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/training-program.csv")
print(df.shape)
df.head()

# ## Cleaning

assert df.notna().all().all() and set(df.training) == {0, 1}

# ## Exploratory analysis

for t, g in df.groupby("training"): plt.hist(g.motivation, bins=30, alpha=.6, density=True, label=["not enrolled", "enrolled"][t])
plt.xlabel("motivation (hidden in real life)"); plt.legend(); plt.title("Enrolled people were more motivated"); plt.show()

# ## Statistical reasoning
# 
# If motivation $M$ raises both enrolment and wages, then without $M$ the coefficient on training converges to $\tau+\gamma\delta$, where $\gamma$ is the effect of $M$ and $\delta$ is the coefficient of training in a regression of $M$ on the included variables.
# 
# ## Model estimation

import statsmodels.formula.api as smf
f = lambda q: smf.ols(q, df).fit(cov_type="HC3")
raw, some, full = f("wage ~ training"), f("wage ~ training + education + age"), f("wage ~ training + education + age + motivation")
ps = smf.logit("training ~ education + age + motivation", df).fit(disp=0).predict(); w = np.where(df.training == 1, 1/ps, 1/(1-ps)); t = df.training == 1
ipw = np.average(df.wage[t], weights=w[t])-np.average(df.wage[~t], weights=w[~t])

# ## Diagnostics
# 
# The omitted-variable formula should hold exactly in the sample.

aux = smf.ols("motivation ~ training + education + age", df).fit(); check = full.params["training"]+full.params["motivation"]*aux.params["training"]
assert abs(check-some.params["training"]) < 1e-9
result = dict(raw=raw.params["training"], partial=some.params["training"], full=full.params["training"], se_full=full.bse["training"], ipw=ipw, max_weight=w.max())
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The truth is 1.5. The raw gap is 5.39. Adjusting for education and age gives 2.56, still far off. Adding motivation gives 1.79 (SE 0.22), within about 1.3 standard errors of the truth. Inverse-probability weighting gives 2.04: it leans on a few people with weights as large as 17. In a real study motivation would be missing, and nothing in the first two regressions would warn you.

# ## Limitations
# 
# - Simulated data with a constant effect and a correct linear model.
# - Success here does not show that adjustment works in a given real study.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `05-training-confounding.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

# # A slope that changes sign
# 
# **Research question.** Is bill depth larger or smaller for penguins with longer bills?
# 
# **Learning objective.** See how a grouping variable can reverse an association.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Palmer penguins. Source: Palmer Station LTER; packaged by Horst, Hill and Gorman, https://github.com/allisonhorst/palmerpenguins
# 
# **License.** CC0 1.0
# 
# **Data dictionary.**
# 
# - `species`: Adelie, Chinstrap or Gentoo (0 missing)
# - `island`: Biscoe, Dream or Torgersen (0 missing)
# - `bill_length_mm`: Bill length, mm (2 missing)
# - `bill_depth_mm`: Bill depth, mm (2 missing)
# - `flipper_length_mm`: Flipper length, mm (2 missing)
# - `body_mass_g`: Body mass, g (2 missing)
# - `sex`: female or male (11 missing)
# - `year`: Study year (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/penguins.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# Two birds lack bill measurements. We drop them and say so.

d = df.dropna(subset=["bill_length_mm", "bill_depth_mm"]); print(len(df)-len(d), "rows dropped"); assert len(d) == 342

# ## Exploratory analysis

for s, g in d.groupby("species"):
    plt.scatter(g.bill_length_mm, g.bill_depth_mm, s=9, label=s); b = np.polyfit(g.bill_length_mm, g.bill_depth_mm, 1); r = np.array([g.bill_length_mm.min(), g.bill_length_mm.max()]); plt.plot(r, np.polyval(b, r))
b = np.polyfit(d.bill_length_mm, d.bill_depth_mm, 1); r = np.array([32, 60]); plt.plot(r, np.polyval(b, r), "k--", label="all birds"); plt.xlabel("bill length, mm"); plt.ylabel("bill depth, mm"); plt.legend(); plt.show()

# ## Statistical reasoning
# 
# The pooled slope mixes differences between species with differences within species. Adding species indicators keeps only the second.
# 
# ## Model estimation

import statsmodels.formula.api as smf
pooled = smf.ols("bill_depth_mm ~ bill_length_mm", d).fit(); within = smf.ols("bill_depth_mm ~ bill_length_mm + C(species)", d).fit()

# ## Diagnostics
# 
# Does the within slope differ between species?

inter = smf.ols("bill_depth_mm ~ bill_length_mm * C(species)", d).fit(); F, p, _ = inter.compare_f_test(within)
result = dict(pooled=pooled.params["bill_length_mm"], within=within.params["bill_length_mm"], se_within=within.bse["bill_length_mm"], r2_pooled=pooled.rsquared, r2_within=within.rsquared, p_inter=p)
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# Ignoring species, the slope is -0.085. Comparing birds of the same species, it is +0.200 (SE 0.017). Both numbers are correct answers to different questions. The interaction test gives p = 0.62, so these data do not show that the slope differs between species; that is not proof that it is the same.

# ## Limitations
# 
# - Observational and not a random sample of penguins.
# - The choice to condition on species comes from biology, not from the data alone.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `04-penguins-simpson.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

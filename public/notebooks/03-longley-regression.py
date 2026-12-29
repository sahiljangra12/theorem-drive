# # Least squares when predictors overlap
# 
# **Research question.** How stable are the Longley coefficients, and do two algorithms agree on them?
# 
# **Learning objective.** Diagnose collinearity and see why the algorithm matters.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Longley macroeconomic data. Source: J. W. Longley (1967); certified by NIST StRD, https://www.itl.nist.gov/div898/strd/lls/data/Longley.shtml
# 
# **License.** Public domain
# 
# **Data dictionary.**
# 
# - `employed`: Total employment (0 missing)
# - `gnp_deflator`: GNP implicit price deflator (1954 = 100) (0 missing)
# - `gnp`: Gross national product (0 missing)
# - `unemployed`: Number unemployed (0 missing)
# - `armed_forces`: Size of the armed forces (0 missing)
# - `population`: Non-institutional population aged 14 and over (0 missing)
# - `year`: Year (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/longley.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# Check types and missing values.

assert df.notna().all().all() and len(df) == 16

# ## Exploratory analysis

c = df.drop(columns="employed").corr()
plt.imshow(c, cmap="PuOr", vmin=-1, vmax=1); plt.xticks(range(6), c.columns, rotation=40, ha="right"); plt.yticks(range(6), c.columns); plt.colorbar(label="correlation"); plt.title("Predictors move together"); plt.show()

# ## Statistical reasoning
# 
# With nearly collinear columns, $\mathrm{Var}(\hat\beta_j)=\sigma^2/[(1-R_j^2)\,SS_j]$ becomes large because $R_j^2$ is close to 1.
# 
# ## Model estimation

import statsmodels.api as sm
from statsmodels.stats.outliers_influence import variance_inflation_factor as vif
X = sm.add_constant(df.drop(columns="employed").astype(float)); y = df.employed.astype(float)
fit = sm.OLS(y, X).fit(); fit.summary2().tables[1].round(3)

# ## Diagnostics
# 
# NIST certifies the coefficient of `gnp` in this scaling as −0.0358191792925910.

v = [vif(X.values, i) for i in range(1, 7)]
b_ne = np.linalg.inv(X.values.T@X.values)@X.values.T@y.values
drop = sm.OLS(y[:-1], X[:-1]).fit()
result = dict(b_gnp=fit.params["gnp"], b_unemployed=fit.params["unemployed"], r2=fit.rsquared, max_vif=max(v), b_gnp_drop=drop.params["gnp"])
print("QR/SVD digits:", -np.log10(abs(fit.params["gnp"]/-0.0358191792925910-1)), " explicit inverse digits:", -np.log10(abs(b_ne[2]/-0.0358191792925910-1)))
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The fit looks excellent (R² = 0.9955), but the largest variance inflation factor is 1789. Dropping only 1962 moves the `gnp` coefficient from -0.0358 to -0.0273. Good overall fit and unusable individual coefficients can go together.

# ## Limitations
# 
# - Sixteen yearly aggregates cannot support claims about the economy.
# - Observations are ordered in time, so independence is doubtful.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `03-longley-regression.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

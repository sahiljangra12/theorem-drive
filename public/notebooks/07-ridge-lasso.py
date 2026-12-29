# # Ridge and lasso with correlated predictors
# 
# **Research question.** How do two penalties treat a group of nearly identical predictors?
# 
# **Learning objective.** Tune a penalty with scaling inside each fold.
# 
# **Required packages.** numpy, pandas, matplotlib, scikit-learn
# 
# **Dataset.** Simulated regression with correlated predictors. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `y`: Outcome: 1.2·x1 + 0.8·x5 − 0.6·x6 + noise (0 missing)
# - `x1`: Predictor sharing a common factor (0 missing)
# - `x2`: Predictor sharing a common factor (0 missing)
# - `x3`: Predictor sharing a common factor (0 missing)
# - `x4`: Predictor sharing a common factor (0 missing)
# - `x5`: Independent predictor (0 missing)
# - `x6`: Independent predictor (0 missing)
# - `x7`: Independent predictor (0 missing)
# - `x8`: Independent predictor (0 missing)
# - `x9`: Independent predictor (0 missing)
# - `x10`: Independent predictor (0 missing)
# - `x11`: Independent predictor (0 missing)
# - `x12`: Independent predictor (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/correlated-predictors.csv")
print(df.shape)
df.head()

# ## Cleaning

assert df.notna().all().all()
X, y = df.drop(columns="y"), df.y

# ## Exploratory analysis

print("Mean correlation inside the block:", round((X.iloc[:, :4].corr().values.sum()-4)/12, 3))

# ## Statistical reasoning
# 
# Both methods minimise $\frac{1}{2n}\|y-X\beta\|^2+\lambda P(\beta)$. Ridge uses $\frac12\|\beta\|_2^2$ and shares weight across correlated columns. The lasso uses $\|\beta\|_1$ and can drop columns.
# 
# ## Model estimation
# 
# The scaler sits inside the pipeline, so held-out rows never affect it.

from sklearn.linear_model import Ridge, Lasso, LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
n = len(y); lam = np.geomspace(.002, 3, 40); folds = np.arange(n) % 10
def cv(make):
    return np.array([np.mean([(y[folds == f]-make_pipeline(StandardScaler(), make(l)).fit(X[folds != f], y[folds != f]).predict(X[folds == f])).pow(2).mean() for f in range(10)]) for l in lam])
ridge = lambda l, m=n*.9: Ridge(alpha=l*m); lasso = lambda l: Lasso(alpha=l, max_iter=100000, tol=1e-10)
cr, cl = cv(ridge), cv(lasso); lr, ll = lam[cr.argmin()], lam[cl.argmin()]

# ## Diagnostics

plt.semilogx(lam, cr, label="ridge"); plt.semilogx(lam, cl, label="lasso"); plt.xlabel("λ"); plt.ylabel("10-fold CV error"); plt.legend(); plt.show()
Z = StandardScaler().fit_transform(X); br = Ridge(alpha=lr*n).fit(Z, y).coef_; bl = Lasso(alpha=ll, max_iter=100000, tol=1e-10).fit(Z, y).coef_
print(pd.DataFrame({"ridge": br, "lasso": bl}, index=X.columns).round(3).T)
result = dict(lambda_ridge=lr, lambda_lasso=ll, cv_ridge=cr.min(), cv_lasso=cl.min(), nonzero_lasso=int((bl != 0).sum()), ridge_x1=br[0], ridge_x2=br[1], lasso_x1=bl[0])
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The smallest cross-validated errors are 0.996 for ridge and 0.926 for the lasso. Only x1 in the correlated block truly matters. Ridge gives x1 0.89 and also gives x2 0.26. The lasso keeps 6 of 12 predictors, more than the three that matter: tuning for prediction does not aim at finding the true set.

# ## Limitations
# 
# - One simulated dataset and one assignment to folds.
# - The reported minimum is slightly optimistic because the same folds chose λ.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `07-ridge-lasso.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

# # What covariate adjustment buys in a randomised trial
# 
# **Research question.** How much precision does adjusting for the pretest add?
# 
# **Learning objective.** Compare a difference in means with an adjusted estimate, and check by randomisation inference.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Simulated tutoring trial, blocked by school. Source: TheoremDrive, https://github.com/sahiljangra12/theorem-drive/blob/main/validation/data-build/build_datasets.py
# 
# **License.** CC BY 4.0
# 
# **Data dictionary.**
# 
# - `student`: Student identifier (0 missing)
# - `school`: School (the randomisation block) (0 missing)
# - `tutoring`: 1 = assigned to tutoring (0 missing)
# - `pretest`: Score before the trial (0 missing)
# - `posttest`: Score after the trial (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/tutoring-trial.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# Each school should have 10 treated and 10 control students.

assert (df.groupby("school").tutoring.sum() == 10).all()

# ## Exploratory analysis

for t, g in df.groupby("tutoring"): plt.scatter(g.pretest, g.posttest, s=9, label=["control", "tutoring"][t])
plt.xlabel("pretest"); plt.ylabel("post-test"); plt.legend(); plt.show()

# ## Statistical reasoning
# 
# Random assignment already makes the difference in means unbiased. A baseline that predicts the outcome removes variance, not bias.
# 
# ## Model estimation

import statsmodels.formula.api as smf
raw = smf.ols("posttest ~ tutoring", df).fit(cov_type="HC2"); adj = smf.ols("posttest ~ tutoring + pretest + C(school)", df).fit(cov_type="HC2")

# ## Diagnostics
# 
# Randomisation inference: reassign within schools, as the design did.

rng = np.random.default_rng(9); y = df.posttest.to_numpy().reshape(20, 20); T = df.tutoring.to_numpy().reshape(20, 20); obs = y[T == 1].mean()-y[T == 0].mean(); ref = np.empty(5000)
for i in range(5000):
    P = rng.permuted(T, axis=1); ref[i] = y[P == 1].mean()-y[P == 0].mean()
p = (1+(abs(ref) >= abs(obs)-1e-12).sum())/5001; plt.hist(ref, bins=50); plt.axvline(obs, color="C1"); plt.title("Differences under reassignment"); plt.show()
result = dict(raw=raw.params["tutoring"], se_raw=raw.bse["tutoring"], adj=adj.params["tutoring"], se_adj=adj.bse["tutoring"], variance_ratio=(raw.bse["tutoring"]/adj.bse["tutoring"])**2, p_randomisation=p)
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# The raw estimate is 5.77 (SE 1.12); the adjusted one is 4.18 (SE 0.75). The truth is 4. Adjustment is worth about 2.2 times as many students. The randomisation p-value is 0.0002, the smallest value 5,000 reassignments can give if none is as extreme.

# ## Limitations
# 
# - Simulated students, with full compliance and no dropout.
# - Baseline adjustment should be chosen before seeing outcomes.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `09-tutoring-trial.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

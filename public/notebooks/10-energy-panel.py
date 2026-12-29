# # Energy and income: between countries and within them
# 
# **Research question.** Is the energy–income relationship the same across countries as it is within a country over time?
# 
# **Learning objective.** Contrast pooled and two-way fixed-effects elasticities with clustered errors.
# 
# **Required packages.** numpy, pandas, matplotlib, statsmodels
# 
# **Dataset.** Energy use, GDP and CO₂ by country, 2000–2022. Source: Our World in Data, https://github.com/owid/co2-data
# 
# **License.** CC BY 4.0 (Our World in Data). Rights in the underlying series stay with their original providers.
# 
# **Data dictionary.**
# 
# - `country`: Country name (0 missing)
# - `iso_code`: ISO 3166-1 alpha-3 code (0 missing)
# - `year`: Calendar year (0 missing)
# - `population`: Population (0 missing)
# - `gdp`: GDP, international dollars at 2011 prices (0 missing)
# - `primary_energy_consumption`: Primary energy, terawatt-hours (0 missing)
# - `energy_per_capita`: Primary energy per person, kilowatt-hours (0 missing)
# - `co2`: Fossil and industry CO₂, million tonnes, production-based (0 missing)
# - `co2_per_capita`: CO₂ per person, tonnes (0 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
df = pd.read_csv("../datasets/energy-emissions.csv")
print(df.shape)
df.head()

# ## Cleaning
# 
# Keep countries observed in all 23 years so that composition stays fixed. This drops countries with incomplete records.

d = df.assign(lne=np.log(df.energy_per_capita), lng=np.log(df.gdp/df.population)); d = d[np.isfinite(d.lne) & np.isfinite(d.lng)]
d = d[d.groupby("iso_code").year.transform("size") == 23].copy(); print(d.iso_code.nunique(), "countries kept of", df.iso_code.nunique())

# ## Exploratory analysis

z = d[d.year == 2022]; plt.scatter(z.lng, z.lne, s=10); plt.xlabel("log GDP per person"); plt.ylabel("log energy per person"); plt.title("Across countries, 2022"); plt.show()

# ## Statistical reasoning
# 
# $\log E_{it}=\beta\log G_{it}+\alpha_i+\gamma_t+\varepsilon_{it}$. The country terms $\alpha_i$ absorb everything fixed about a country, such as climate.
# 
# ## Model estimation

import statsmodels.api as sm
def fit(y, x, k=0):
    n = len(y); X = np.column_stack([np.ones(n), x]); G = d.iso_code.astype("category").cat.codes.to_numpy(); b = np.linalg.lstsq(X, y, rcond=None)[0]; e = y-X@b; B = np.linalg.inv(X.T@X); S = np.zeros((G.max()+1, 2)); np.add.at(S, G, X*e[:, None]); g = G.max()+1; V = B@S.T@S@B*g/(g-1); return b[1], V[1, 1]**.5
wi = lambda v: v-d.groupby("iso_code")[v.name].transform("mean")-d.groupby("year")[v.name].transform("mean")+v.mean()
pool, se_p = fit(d.lne.to_numpy(), d.lng.to_numpy()); fe, se_f = fit(wi(d.lne).to_numpy(), wi(d.lng).to_numpy())

# ## Diagnostics
# 
# Compare with standard errors that wrongly treat every row as independent, and with a ten-year change model.

naive = sm.OLS(wi(d.lne), sm.add_constant(wi(d.lng))).fit().bse.iloc[1]
w = d.pivot(index="iso_code", columns="year", values=["lne", "lng"]); dy, dx = w["lne"][2022]-w["lne"][2012], w["lng"][2022]-w["lng"][2012]; ld = np.polyfit(dx, dy, 1)[0]
result = dict(countries=int(d.iso_code.nunique()), pooled=pool, se_pooled=se_p, fe=fe, se_fe=se_f, se_naive=naive, long_diff=ld)
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# Across 162 countries, 1% higher GDP per person goes with about 1.29% higher energy use per person (clustered SE 0.03). Within a country, after removing shared yearly changes, the figure is 0.60% (SE 0.08). Treating rows as independent would give an SE of 0.020, which is far too small. The 2012–2022 change model gives 0.52.

# ## Limitations
# 
# - Association, not a causal effect: income, energy use, prices and industrial structure move together.
# - Balanced-panel selection drops countries with incomplete data.
# - No energy-policy conclusion follows from these estimates.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `10-energy-panel.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

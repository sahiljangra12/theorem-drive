# # Asking questions with SQL, and counting what is missing
# 
# **Research question.** Which economies have gaps in reported GDP, and how did median GDP per person change?
# 
# **Learning objective.** Use SQL aggregation and window functions without hiding missing values.
# 
# **Required packages.** pandas, matplotlib, sqlite3 (standard library)
# 
# **Dataset.** GDP and population by country, 1990–2024. Source: World Bank, https://github.com/datasets/gdp
# 
# **License.** CC BY 4.0. Attribution: World Bank, World Development Indicators.
# 
# **Data dictionary.**
# 
# - `country`: Economy name (0 missing)
# - `code`: ISO 3166-1 alpha-3 code (0 missing)
# - `year`: Calendar year (0 missing)
# - `population`: Total population, midyear (0 missing)
# - `gdp_usd`: GDP in current US dollars (213 missing)

# ## Data loading

import json
import numpy as np, pandas as pd, matplotlib.pyplot as plt
plt.rcParams.update({"figure.figsize": (7, 3.4), "figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False, "font.size": 9, "axes.prop_cycle": plt.cycler(color=["#5243D9", "#C98A1B", "#1F8A70", "#C2415B"])})
import sqlite3
df = pd.read_csv("../datasets/gdp-population.csv"); db = sqlite3.connect(":memory:"); df.to_sql("wdi", db, index=False)
q = lambda s: pd.read_sql(s, db)
q("SELECT COUNT(*) AS row_count, COUNT(gdp_usd) AS with_gdp, COUNT(DISTINCT code) AS economies FROM wdi")

# ## Cleaning
# 
# `COUNT(gdp_usd)` skips NULL and `COUNT(*)` does not. The difference is the missing count.

gaps = q("SELECT country, COUNT(*)-COUNT(gdp_usd) AS missing FROM wdi GROUP BY country HAVING missing > 0 ORDER BY missing DESC, country"); gaps.head(8)

# ## Exploratory analysis
# 
# ## Statistical reasoning
# 
# The mean of GDP per person is pulled up by a few very rich economies, so we use the median.
# 
# ## Model estimation
# 
# Median with a window function.

med = q("""WITH r AS (SELECT year, gdp_usd/population AS y, ROW_NUMBER() OVER (PARTITION BY year ORDER BY gdp_usd/population) AS k, COUNT(*) OVER (PARTITION BY year) AS n FROM wdi WHERE gdp_usd IS NOT NULL)
SELECT year, AVG(y) AS median_gdp_pc, MAX(n) AS economies FROM r WHERE k IN ((n+1)/2, (n+2)/2) GROUP BY year ORDER BY year""")
med.plot(x="year", y="median_gdp_pc", legend=False); plt.ylabel("median GDP per person, current US$"); plt.show()

# ## Diagnostics
# 
# Check the SQL median against pandas.

chk = df.dropna().assign(y=lambda x: x.gdp_usd/x.population).groupby("year").y.median(); assert np.allclose(chk.values, med.median_gdp_pc.values)
result = dict(missing=int(gaps.missing.sum()), economies_with_gaps=int(len(gaps)), median1990=med.median_gdp_pc.iloc[0], median2023=med[med.year == 2023].median_gdp_pc.item(), n1990=int(med.economies.iloc[0]), n2023=int(med[med.year == 2023].economies.item()))
result = {k: (round(float(v), 6) if not isinstance(v, (int, str)) else v) for k, v in result.items()}
print("RESULT " + json.dumps(result))

# ## Interpretation
# 
# 20 economies have at least one missing year, 213 missing values in all. The median went from US\$1,590 in 1990 to US\$7,827 in 2023, but the first covers 190 economies and the second 199. Part of the change is therefore a change in who is counted, and these are current dollars, not adjusted for inflation.

# ## Limitations
# 
# - Current US dollars mix prices, exchange rates and real output.
# - Missing GDP is more common where statistical systems are weak, so it is not random.

# ## Reproducibility
# 
# Tested with Python 3.13.18, NumPy 2.5.3, pandas 3.0.5, SciPy 1.18.1, statsmodels 0.15.0, scikit-learn 1.9.1, Matplotlib 3.11.2. Random steps use fixed seeds. The matching R script is `11-sql-gdp.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.

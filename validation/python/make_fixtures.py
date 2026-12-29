"""Reference values from SciPy, statsmodels and scikit-learn. No TheoremDrive code is imported."""
import json, platform, sys, pathlib
import numpy as np, scipy, scipy.stats as st, scipy.special as sp, scipy.integrate as si, statsmodels, statsmodels.api as sm, sklearn
from statsmodels.stats.power import TTestIndPower, TTestPower
from statsmodels.stats.multitest import multipletests
from statsmodels.stats.proportion import proportion_confint
from statsmodels.stats.outliers_influence import OLSInfluence, variance_inflation_factor
from statsmodels.stats.diagnostic import het_breuschpagan
from sklearn.linear_model import ElasticNet
out = pathlib.Path(__file__).parents[1] / "fixtures" / "python.json"
f = lambda a: [None if not np.isfinite(v) else float(v) for v in np.atleast_1d(a).ravel()]
D = {
 "bernoulli": [([.3], st.bernoulli(.3))], "binomial": [([20,.4], st.binom(20,.4)), ([200,.03], st.binom(200,.03)), ([7,.95], st.binom(7,.95))],
 "geometric": [([.25], st.geom(.25)), ([.03], st.geom(.03))], "negative-binomial": [([5,.4], st.nbinom(5,.4)), ([1,.1], st.nbinom(1,.1))],
 "poisson": [([4], st.poisson(4)), ([.3], st.poisson(.3)), ([75], st.poisson(75))], "hypergeometric": [([60,24,15], st.hypergeom(60,24,15)), ([20,15,12], st.hypergeom(20,15,12))],
 "discrete-uniform": [([1,6], st.randint(1,7))], "uniform": [([-1,3], st.uniform(-1,4))], "normal": [([1.2,2.5], st.norm(1.2,2.5))], "standard-normal": [([], st.norm())],
 "exponential": [([2], st.expon(scale=.5))], "gamma": [([3,1], st.gamma(3)), ([.3,2], st.gamma(.3,scale=2)), ([28,.5], st.gamma(28,scale=.5))], "beta": [([2,5], st.beta(2,5)), ([.4,.7], st.beta(.4,.7)), ([45,3], st.beta(45,3))],
 "student-t": [([4], st.t(4)), ([1], st.t(1)), ([2], st.t(2)), ([80], st.t(80))], "chi-square": [([5], st.chi2(5)), ([1], st.chi2(1)), ([50], st.chi2(50))], "f": [([4,20], st.f(4,20)), ([1,3], st.f(1,3)), ([10,90], st.f(10,90))],
 "lognormal": [([0,.6], st.lognorm(.6)), ([1,1.5], st.lognorm(1.5,scale=np.e))], "weibull": [([1.8,2], st.weibull_min(1.8,scale=2)), ([.6,1], st.weibull_min(.6))], "laplace": [([1,2], st.laplace(1,2))],
}
us = [1e-6, .001, .025, .1, .37, .5, .8, .95, .975, .999, .999999]
dist = []
for k, cases in D.items():
    for p, d in cases:
        disc = hasattr(d.dist, "pmf") if hasattr(d, "dist") else False
        disc = isinstance(d.dist, st.rv_discrete)
        q = d.ppf(us); m, v = d.stats("mv")
        x = np.unique(q)
        dist.append(dict(id=k, p=p, u=us, q=f(q), x=f(x), pdf=f(d.pmf(x) if disc else d.pdf(x)), cdf=f(d.cdf(x)), sf=f(d.sf(x)), mean=f(m)[0], var=f(v)[0]))
z = [-37, -20, -8, -5, -1.3, 0, .4, 2, 6, 9]
special = dict(z=z, normcdf=f(sp.ndtr(z)), p=[1e-300, 1e-20, 1e-8, .02, .3, .9, 1-1e-9], normq=f(sp.ndtri([1e-300, 1e-20, 1e-8, .02, .3, .9, 1-1e-9])), g=[.1, .5, 1, 3.7, 50, 300.5, 1e5], lgamma=f(sp.gammaln([.1, .5, 1, 3.7, 50, 300.5, 1e5])), nct=[[1.5, 10, 1], [2.0, 5, 0], [-1, 30, .7], [2.3, 58, 3.1], [4, 3, 2]])
special["nctcdf"] = [float(st.nct.cdf(t, v, d)) if d else float(st.t.cdf(t, v)) for t, v, d in special["nct"]]
# classic small samples, typed by hand for the tests (invented numbers)
a = [5.1, 4.8, 6.0, 5.5, 5.9, 4.4, 6.3, 5.2]; b = [4.2, 4.9, 3.8, 5.0, 4.1, 4.6, 3.9, 5.6]; c = [6.1, 6.8, 5.9, 7.2, 6.4]
A, B, C = map(np.array, (a, b, c)); inf = dict(a=a, b=b, c=c)
def pack(r): ci = r.confidence_interval(); return [float(r.statistic), float(r.df), float(r.pvalue), float(ci.low), float(ci.high)]
inf["one"] = pack(st.ttest_1samp(A, 5)); inf["one_greater"] = [float(v) for v in (lambda r: (r.statistic, r.pvalue))(st.ttest_1samp(A, 5, alternative="greater"))]
inf["welch"] = pack(st.ttest_ind(A, C, equal_var=False)); inf["pooled"] = pack(st.ttest_ind(A, C)); inf["paired"] = pack(st.ttest_rel(A, B)); inf["welch_less"] = float(st.ttest_ind(A, C, equal_var=False, alternative="less").pvalue)
r = st.f_oneway(A, B, C); inf["anova"] = [float(r.statistic), float(r.pvalue)]; r = st.levene(A, B, C, center="median"); inf["levene"] = [float(r.statistic), float(r.pvalue)]
tab = [[12, 5, 9], [7, 14, 10]]; r = st.chi2_contingency(tab, correction=False); inf["tab"] = tab; inf["chi2"] = [float(r.statistic), int(r.dof), float(r.pvalue)]
r = st.pearsonr(A, B); ci = r.confidence_interval(); inf["cor"] = [float(r.statistic), float(r.pvalue), float(ci.low), float(ci.high)]
inf["prop"] = {f"{k}/{n}": {m: list(map(float, proportion_confint(k, n, method=mm))) for m, mm in dict(wald="normal", wilson="wilson", agresti="agresti_coull", exact="beta", jeffreys="jeffreys").items()} for k, n in [(7, 40), (1, 9), (88, 90)]}
ps = [.01, .04, .03, .005, .2, .6, .0004]; inf["ps"] = ps
for m, k in (("bonferroni", "bonferroni"), ("holm", "holm"), ("bh", "fdr_bh"), ("by", "fdr_by")): inf[m] = [float(v) for v in multipletests(ps, method=k)[1]]
pw = []
for d, n1, n2, al in [(.5, 30, 30, .05), (.2, 100, 50, .05), (.8, 10, 25, .01), (.3, 176, 176, .05)]:
    pw.append(dict(d=d, n1=n1, n2=n2, alpha=al, two=float(TTestIndPower().power(d, n1, al, ratio=n2/n1)), one=float(TTestIndPower().power(d, n1, al, ratio=n2/n1, alternative="larger")), single=float(TTestPower().power(d, n1, al))))
nn = [dict(d=d, power=p, alpha=al, n=float(TTestIndPower().solve_power(d, None, al, p))) for d, p, al in [(.5, .8, .05), (.2, .9, .05), (.8, .8, .01), (1.2, .95, .05)]]
# regression
rng = np.random.default_rng(20270101); n = 40; X = np.column_stack([np.ones(n), rng.normal(size=n), rng.normal(size=n)*3+5]); X = np.column_stack([X, .7*X[:, 1]+rng.normal(size=n)*.4]); y = X @ [2, 1.5, -.4, .8] + rng.normal(size=n)*(1+.3*np.abs(X[:, 1]))
m = sm.OLS(y, X).fit(); I = OLSInfluence(m); h = m.get_robustcov_results("HC3"); bp = het_breuschpagan(m.resid, X)
pr = m.get_prediction([[1, .5, 6, .2]]).summary_frame(alpha=.05).iloc[0]
reg = dict(X=X.tolist(), y=y.tolist(), beta=f(m.params), se=f(m.bse), t=f(m.tvalues), p=f(m.pvalues), hc3=f(h.bse), r2=float(m.rsquared), adj=float(m.rsquared_adj), F=float(m.fvalue), pF=float(m.f_pvalue), aic=float(m.aic)+2, lev=f(I.hat_matrix_diag), stud=f(I.resid_studentized_internal), cook=f(I.cooks_distance[0]), dw=float(sm.stats.durbin_watson(m.resid)), bp=[float(bp[0]), float(bp[1])], vif=[float(variance_inflation_factor(X, j)) for j in (1, 2, 3)], pred=f(pr.values))
yb = (rng.random(n) < 1/(1+np.exp(-(X[:, 1]-.2*(X[:, 2]-5))))).astype(int); yp = rng.poisson(np.exp(.4+.5*X[:, 1])); Xs = X[:, :3]
lg = sm.GLM(yb, Xs, family=sm.families.Binomial()).fit(tol=1e-14, maxiter=100); po = sm.GLM(yp, Xs, family=sm.families.Poisson()).fit(tol=1e-14, maxiter=100)
glm = dict(yb=yb.tolist(), yp=yp.tolist(), logit=dict(b=f(lg.params), se=f(lg.bse), dev=float(lg.deviance), ll=float(lg.llf)), pois=dict(b=f(po.params), se=f(po.bse), dev=float(po.deviance), ll=float(po.llf)))
Z = X[:, 1:]; Zs = (Z-Z.mean(0))/Z.std(0); en = [dict(lam=l, alpha=q, z=f(ElasticNet(alpha=l, l1_ratio=q, tol=1e-14, max_iter=10**6).fit(Zs, y).coef_)) for l, q in [(.1, 1), (.4, 1), (.3, .5), (.05, .2)]]
en += [dict(lam=l, alpha=0, z=f(np.linalg.solve(Zs.T@Zs/n+l*np.eye(3), Zs.T@(y-y.mean())/n))) for l in (.1, 2)]
G = np.array([[4, 1, .5], [1, 3, -1], [.5, -1, 2]]); H = np.array([[1, 2, 0], [0, 1, 4], [3, 1, 1], [2, 2, 2.5]]); w, _ = np.linalg.eigh(G)
lin = dict(G=G.tolist(), ev=f(w[::-1]), H=H.tolist(), sv=f(np.linalg.svd(H)[1]), det=float(np.linalg.det(G)))
integ = [float(si.quad(lambda x: np.exp(-x*x), 0, 2, epsabs=1e-14)[0]), float(np.sqrt(np.pi)/2*sp.erf(2))]
bay = dict(beta=f(st.beta(2+7, 3+13).interval(.95)), pab=float(st.beta(9, 16).sf(.5)), bb=f(st.betabinom(10, 9, 16).pmf(range(11))), gp=f(st.gamma(2+31, scale=1/(1+10)).interval(.95)))
out.write_text(json.dumps(dict(meta=dict(python=platform.python_version(), numpy=np.__version__, scipy=scipy.__version__, statsmodels=statsmodels.__version__, sklearn=sklearn.__version__), dist=dist, special=special, inf=inf, power=pw, nsize=nn, reg=reg, glm=glm, enet=en, lin=lin, integ=integ, bayes=bay), indent=0, allow_nan=False)); print("wrote", out)

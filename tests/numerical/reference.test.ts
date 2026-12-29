import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as D from '../../src/engine/distributions';
import * as S from '../../src/engine/special';
import * as I from '../../src/engine/inference';
import * as R from '../../src/engine/regression';
import * as L from '../../src/engine/linalg';
import * as B from '../../src/engine/bayes';
import { integrate } from '../../src/engine/calculus';
const rd = (f: string) => JSON.parse(readFileSync(new URL(`../../validation/fixtures/${f}.json`, import.meta.url), 'utf8'));
const P = rd('python'), Q = rd('r');
/** Relative agreement, with an absolute floor for values that are zero or negligible. */
const near = (got: any, want: any, rel = 1e-8, abs = 1e-12, msg = '') => { if (want === null) { expect(Number.isFinite(got), msg).toBe(false); return; } const e = Math.abs(got - want); expect(e <= Math.max(abs, rel * Math.abs(want)), `${msg} got ${got}, reference ${want}`).toBe(true); };
const all = (g: any[], w: any[], rel?: number, abs?: number, m = '') => { expect(g.length).toBe(w.length); g.forEach((v, i) => near(v, w[i], rel, abs, `${m}[${i}]`)); };

describe('TEST 05/07 distributions against SciPy', () => {
  for (const c of P.dist) it(`${c.id}(${c.p.join(', ')})`, () => {
    const d = D.dist(c.id); expect(d.valid(c.p)).toBeNull();
    c.x.forEach((x: number, i: number) => { near(d.pdf(x, c.p), c.pdf[i], 1e-9, 1e-14, `pdf(${x})`); near(d.cdf(x, c.p), c.cdf[i], 1e-9, 1e-14, `cdf(${x})`); near(d.sf(x, c.p), c.sf[i], 1e-8, 1e-14, `sf(${x})`); });
    c.u.forEach((u: number, i: number) => near(d.q(u, c.p), c.q[i], 1e-7, 1e-9, `q(${u})`));
    near(d.mean(c.p), c.mean, 1e-10, 1e-14, 'mean'); near(d.variance(c.p), c.var, 1e-9, 1e-14, 'var');
  });
  it('quantiles agree with R', () => { const q = Q.q, g = (id: string, p: number[]) => Q.u.map((u: number) => D.dist(id).q(u, p)); all(g('student-t', [4]), q.t4); all(g('chi-square', [5]), q.chi5); all(g('f', [4, 20]), q.f); all(g('gamma', [0.3, 2]), q.gamma, 1e-7); all(g('beta', [0.4, 0.7]), q.beta, 1e-7); all(g('negative-binomial', [5, 0.4]), q.nb); all(g('hypergeometric', [60, 24, 15]), q.hyper); all(g('weibull', [1.8, 2]), q.weib); });
  it('covers all 19 laws', () => expect(new Set(P.dist.map((c: any) => c.id)).size).toBe(D.distributions.length));
});
describe('special functions', () => {
  it('normal cdf, quantile, log-gamma, noncentral t', () => { const s = P.special; all(s.z.map(S.normCdf), s.normcdf, 1e-10, 0); all(s.p.map(S.normQ), s.normq, 1e-9); all(s.g.map(S.lgamma), s.lgamma, 1e-12, 1e-12); all(s.nct.map((a: number[]) => I.nctCdf(a[0], a[1], a[2])), s.nctcdf, 1e-7, 1e-9); });
  it('TEST 08 integral of exp(-x²)', () => { const r = integrate((x) => Math.exp(-x * x), 0, 2); near(r.value, P.integ[0], 1e-11); near(r.value, P.integ[1], 1e-11); });
});
describe('TEST 10/11 inference against SciPy and R', () => {
  const i = P.inf, pk = (r: I.TestResult) => [r.stat, r.df, r.p, r.ci[0], r.ci[1]];
  it('t-tests', () => { all(pk(I.tOne(i.a, 5)), i.one); all(pk(I.tTwo(i.a, i.c)), i.welch); all(pk(I.tTwo(i.a, i.c)), Q.welch); all(pk(I.tTwo(i.a, i.c, 'two-sided', 0.95, true)), i.pooled); all(pk(I.tPaired(i.a, i.b)), i.paired); all(pk(I.tPaired(i.a, i.b)), Q.paired); });
  it('one-sided p-values differ from two-sided ones correctly', () => { near(I.tOne(i.a, 5, 'greater').p, i.one_greater[1]); near(I.tTwo(i.a, i.c, 'less').p, i.welch_less); const t = I.tOne(i.a, 5), g = I.tOne(i.a, 5, 'greater'), l = I.tOne(i.a, 5, 'less'); near(2 * Math.min(g.p, l.p), t.p); near(g.p + l.p, 1); });
  it('ANOVA, Levene, chi-square, correlation', () => { const a = I.anova([i.a, i.b, i.c]); all([a.stat, a.p], i.anova); all([a.stat, a.p], Q.anova); const l = I.leveneBF([i.a, i.b, i.c]); all([l.stat, l.p], i.levene); const c = I.chi2Test(i.tab); all([c.stat, c.df, c.p], i.chi2); all([c.stat, c.df, c.p], Q.chi2); const r = I.corTest(i.a, i.b); all([r.est, r.p, ...r.ci], i.cor); all([r.est, r.p, ...r.ci], Q.cor); });
  it('proportion intervals', () => { for (const [k, v] of Object.entries<any>(i.prop)) { const [x, n] = k.split('/').map(Number), c: any = I.propCI(x, n); for (const m of ['wald', 'wilson', 'agresti', 'exact', 'jeffreys']) all(c[m].map((q: number) => Math.min(1, Math.max(0, q))), v[m].map((q: number) => Math.min(1, Math.max(0, q))), 1e-7, 1e-9, k + m); } });
  it('p-value adjustments', () => { const a = I.adjustP(i.ps); all(a.bonferroni, i.bonferroni); all(a.holm, i.holm); all(a.bh, i.bh); all(a.by, i.by); all(a.holm, Q.holm); all(a.bh, Q.bh); all(a.by, Q.by); });
});
describe('TEST 12/13 power and sample size', () => {
  it('power against statsmodels and R pwr', () => P.power.forEach((c: any, k: number) => { near(I.powerT({ d: c.d, n1: c.n1, n2: c.n2, alpha: c.alpha, tails: 2, type: 'two' }), c.two, 1e-6); near(I.powerT({ d: c.d, n1: c.n1, n2: c.n2, alpha: c.alpha, tails: 1, type: 'two' }), c.one, 1e-6); near(I.powerT({ d: c.d, n1: c.n1, alpha: c.alpha, tails: 2, type: 'one' }), c.single, 1e-6); near(I.powerT({ d: c.d, n1: c.n1, n2: c.n2, alpha: c.alpha, tails: 2, type: 'two' }), Q.power[k], 1e-6); }));
  it('sample size is the ceiling of the reference solution', () => P.nsize.forEach((c: any) => expect(I.sampleSizeT({ d: c.d, power: c.power, alpha: c.alpha, tails: 2, type: 'two' }).n1).toBe(Math.ceil(c.n))));
});
describe('TEST 02/03/04 regression', () => {
  const r = P.reg, m = R.ols(r.X, r.y);
  it('coefficients and inference against statsmodels and R', () => { all(m.beta, r.beta); all(m.beta, Q.beta); all(m.se, r.se); all(m.se, Q.se); all(m.t, r.t); all(m.p, r.p, 1e-7); all(m.seHC3, r.hc3); all(m.seHC3, Q.hc3); near(m.r2, r.r2); near(m.adjR2, r.adj); near(m.F, r.F); near(m.pF, r.pF, 1e-7); near(m.aic, r.aic); near(m.aic, Q.aic); });
  it('diagnostics', () => { all(m.lev, r.lev); all(m.lev, Q.lev); all(m.stud, r.stud); all(m.cooks, r.cook); all(m.cooks, Q.cook); near(m.dw, r.dw); near(m.dw, Q.dw); near(m.bp.stat, r.bp[0]); near(m.bp.stat, Q.bp); near(m.bp.p, r.bp[1]); all(R.vif(r.X, [1, 2, 3]), r.vif); });
  it('prediction and confidence intervals', () => { const p = R.predictOls(m, [1, 0.5, 6, 0.2]); all([p.est, ...p.conf, ...p.pred], [r.pred[0], r.pred[2], r.pred[3], r.pred[4], r.pred[5]]); });
  it('rank-deficient design: same fit as R, one coefficient reported as not estimable', () => { const X = r.X.map((v: number[]) => [1, v[1], v[2], v[1] + v[2]]), d = R.ols(X, r.y); expect(d.rank).toBe(3); expect(Q.deficient.rank).toBe(3); expect(d.beta.filter((b) => b === null).length).toBe(Q.deficient.naCount); all(d.fitted, Q.deficient.fitted, 1e-8); near(d.sigma, Q.deficient.sigma); expect(d.aliased.length).toBe(1); });
  it('logistic and Poisson', () => { const X = r.X.map((v: number[]) => v.slice(0, 3)); for (const [k, y, fam] of [['logit', P.glm.yb, 'binomial'], ['pois', P.glm.yp, 'poisson']] as const) { const g = R.glm(X, y, fam); expect(g.converged).toBe(true); all(g.beta, P.glm[k].b, 1e-7); all(g.se, P.glm[k].se, 1e-6); near(g.deviance, P.glm[k].dev, 1e-8); near(g.logLik, P.glm[k].ll, 1e-8); all(g.beta, Q[k].b, 1e-7); near(g.deviance, Q[k].dev, 1e-8); } });
  it('lasso, elastic net and ridge', () => { const X = r.X.map((v: number[]) => v.slice(1)); for (const e of P.enet) all(R.elasticNet(X, r.y, e.lam, e.alpha).z, e.z, 1e-6, 1e-8, `λ=${e.lam} α=${e.alpha}`); });
});
describe('linear algebra against LAPACK', () => { it('eigenvalues, singular values, determinant', () => { all(L.eigSym(P.lin.G).values, P.lin.ev, 1e-12); all(L.svd(P.lin.H).s, P.lin.sv, 1e-12); near(L.det(P.lin.G), P.lin.det, 1e-12); }); });
describe('TEST 18 Bayesian posteriors', () => { it('beta-binomial and gamma-Poisson', () => { const b = B.betaBinomial(2, 3, 7, 20); all(b.ci, P.bayes.beta, 1e-7); near(b.pAbove(0.5), P.bayes.pab, 1e-8); all(P.bayes.bb.map((_: number, j: number) => b.predictive(10, j)), P.bayes.bb, 1e-9); all(B.gammaPoisson(2, 1, 31, 10).ci, P.bayes.gp, 1e-7); }); });

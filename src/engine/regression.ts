import { lstsq, matvec, dot, transpose, solve, type Mat } from './linalg';
import { mean, variance, quantile } from './inference';
import { chi2Tail, fTail, tQuantile, tTail } from './distributions';
import { normCdf, normQ, lgamma } from './special';
const need = (c: boolean, m: string) => { if (!c) throw new Error(m); };

export interface Ols { names: string[]; beta: (number | null)[]; se: number[]; t: number[]; p: number[]; ci: [number, number][]; seHC3: number[]; fitted: number[]; resid: number[]; lev: number[]; stud: number[]; cooks: number[]; sigma: number; df: number; n: number; rank: number; aliased: string[]; r2: number; adjR2: number; F: number; pF: number; rss: number; aic: number; dw: number; bp: { stat: number; df: number; p: number }; xtxInv: Mat; }
/** Ordinary least squares by pivoted Householder QR. X must already hold its intercept column. */
export function ols(X: Mat, y: number[], names = X[0].map((_, j) => `x${j}`), level = 0.95): Ols {
  const n = y.length; need(X.length === n, 'X and y have different numbers of rows.'); need(X.flat().every(Number.isFinite) && y.every(Number.isFinite), 'Remove or impute missing values first. This routine will not drop rows silently.');
  const f = lstsq(X, y, 1e-9), k = f.rank, df = n - k; need(df > 0, `The model has ${k} estimable coefficients and ${n} observations, so no residual degrees of freedom are left.`);
  const b0 = f.x.map((v) => v ?? 0), fitted = matvec(X, b0), resid = y.map((v, i) => v - fitted[i]), rss = dot(resid, resid), s2 = rss / df, ok = f.x.map((v) => v !== null), idx = ok.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  const quad = (r: number[]) => { let s = 0; for (const i of idx) for (const j of idx) s += r[i] * f.xtxInv[i][j] * r[j]; return s; }, lev = X.map(quad);
  const se = f.x.map((v, j) => (v === null ? NaN : Math.sqrt(s2 * f.xtxInv[j][j]))), t = f.x.map((v, j) => (v === null ? NaN : v / se[j])), p = t.map((v) => (Number.isNaN(v) ? NaN : 2 * tTail(Math.abs(v), df))), c = tQuantile(1 - (1 - level) / 2, df);
  const seHC3 = f.x.map((v, a) => { if (v === null) return NaN; let s = 0; for (let i = 0; i < n; i++) { let h = 0; for (const j of idx) h += f.xtxInv[a][j] * X[i][j]; s += (h * resid[i] / (1 - lev[i])) ** 2; } return Math.sqrt(s); });
  const hasInt = idx.some((j) => X.every((r) => r[j] === X[0][j] && r[j] !== 0)), my = hasInt ? mean(y) : 0, tss = y.reduce((s, v) => s + (v - my) ** 2, 0), q = k - (hasInt ? 1 : 0), r2 = tss > 0 ? 1 - rss / tss : NaN, F = q > 0 ? (tss - rss) / q / s2 : NaN;
  const stud = resid.map((e, i) => e / Math.sqrt(s2 * (1 - lev[i]))); let dwn = 0; for (let i = 1; i < n; i++) dwn += (resid[i] - resid[i - 1]) ** 2;
  // Studentised Breusch–Pagan (Koenker): n·R² of squared residuals on X
  const e2 = resid.map((e) => e * e), g = lstsq(X, e2, 1e-9), gf = matvec(X, g.x.map((v) => v ?? 0)), me = mean(e2), sst = e2.reduce((s, v) => s + (v - me) ** 2, 0), bpS = sst > 0 ? n * (1 - e2.reduce((s, v, i) => s + (v - gf[i]) ** 2, 0) / sst) : NaN;
  return { names, beta: f.x, se, t, p, ci: f.x.map((v, j) => (v === null ? [NaN, NaN] : [v - c * se[j], v + c * se[j]]) as [number, number]), seHC3, fitted, resid, lev, stud, cooks: stud.map((r, i) => (r * r * lev[i]) / (k * (1 - lev[i]))), sigma: Math.sqrt(s2), df, n, rank: k, aliased: f.aliased.map((j) => names[j]), r2, adjR2: 1 - ((1 - r2) * (n - (hasInt ? 1 : 0))) / df, F, pF: q > 0 ? fTail(F, q, df) : NaN, rss, aic: n * (Math.log(2 * Math.PI * rss / n) + 1) + 2 * (k + 1), dw: dwn / rss, bp: { stat: bpS, df: q, p: q > 0 ? chi2Tail(bpS, q) : NaN }, xtxInv: f.xtxInv };
}
export function predictOls(m: Ols, x0: number[], level = 0.95) { const idx = m.beta.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0); let est = 0, h = 0; for (const i of idx) { est += (m.beta[i] as number) * x0[i]; for (const j of idx) h += x0[i] * m.xtxInv[i][j] * x0[j]; } const c = tQuantile(1 - (1 - level) / 2, m.df), a = c * m.sigma * Math.sqrt(h), b = c * m.sigma * Math.sqrt(1 + h); return { est, conf: [est - a, est + a] as [number, number], pred: [est - b, est + b] as [number, number] }; }
/** Variance inflation factors for the non-intercept columns. */
export function vif(X: Mat, cols: number[]): number[] { return cols.map((j) => { const others = X.map((r) => r.filter((_, k) => k !== j)), y = X.map((r) => r[j]), f = lstsq(others, y, 1e-9), fit = matvec(others, f.x.map((v) => v ?? 0)), m = mean(y), tss = y.reduce((s, v) => s + (v - m) ** 2, 0), rss = y.reduce((s, v, i) => s + (v - fit[i]) ** 2, 0); return rss <= 1e-12 * tss ? Infinity : tss / rss; }); }
export const design = (x: number[], degree: number): Mat => x.map((v) => Array.from({ length: degree + 1 }, (_, k) => v ** k));
export const qqPoints = (r: number[]) => { const s = r.slice().sort((a, b) => a - b), n = s.length, a = n <= 10 ? 3 / 8 : 0.5; return s.map((v, i) => ({ x: normQ((i + 1 - a) / (n + 1 - 2 * a)), y: v })); };

export function standardise(X: Mat) { const p = X[0].length, mu = Array.from({ length: p }, (_, j) => mean(X.map((r) => r[j]))), s = Array.from({ length: p }, (_, j) => Math.sqrt((variance(X.map((r) => r[j])) * (X.length - 1)) / X.length)); return { Z: X.map((r) => r.map((v, j) => (s[j] > 0 ? (v - mu[j]) / s[j] : 0))), mu, s }; }
/** Elastic net on standardised predictors: (1/2n)||y−Zb||² + λ[α|b|₁ + (1−α)/2 |b|₂²]. */
export function elasticNet(X: Mat, y: number[], lambda: number, alpha: number, start?: number[], tol = 1e-10, maxIter = 20000) {
  need(lambda >= 0, 'λ cannot be negative.'); need(alpha >= 0 && alpha <= 1, 'α must lie between 0 and 1.'); const { Z, mu, s } = standardise(X), n = y.length, p = X[0].length, my = mean(y), b = start ? start.slice() : new Array(p).fill(0), C = transpose(Z), r = y.map((v, i) => v - my - dot(Z[i], b)); let it = 0, ch = Infinity;
  while (it < maxIter && ch > tol) { ch = 0; it++; for (let j = 0; j < p; j++) { if (s[j] === 0) continue; let g = 0; for (let i = 0; i < n; i++) g += C[j][i] * r[i]; g = g / n + b[j]; const nb = (Math.sign(g) * Math.max(0, Math.abs(g) - lambda * alpha)) / (1 + lambda * (1 - alpha)), d = nb - b[j]; if (d !== 0) { for (let i = 0; i < n; i++) r[i] -= d * C[j][i]; b[j] = nb; ch = Math.max(ch, Math.abs(d)); } } }
  const beta = b.map((v, j) => (s[j] > 0 ? v / s[j] : 0)); return { z: b, beta, intercept: my - dot(beta, mu), iterations: it, converged: ch <= tol, rss: dot(r, r) };
}
export const lambdaMax = (X: Mat, y: number[]) => { const { Z } = standardise(X), m = mean(y); return Math.max(...transpose(Z).map((c) => Math.abs(dot(c, y.map((v) => v - m)) / y.length))); };

/** Generalised linear model by iteratively reweighted least squares. */
export function glm(X: Mat, y: number[], family: 'binomial' | 'poisson', ridge = 0) {
  const n = y.length, p = X[0].length; need(family !== 'binomial' || y.every((v) => v === 0 || v === 1), 'Logistic regression needs an outcome coded 0 or 1.'); need(family !== 'poisson' || y.every((v) => Number.isInteger(v) && v >= 0), 'Poisson regression needs non-negative whole counts.'); if (family === 'binomial') need(y.some((v) => v === 1) && y.some((v) => v === 0), 'The outcome has only one class, so there is nothing to fit.');
  const inv = family === 'binomial' ? (e: number) => 1 / (1 + Math.exp(-e)) : (e: number) => Math.exp(Math.min(700, e)); let mu = family === 'binomial' ? y.map((v) => (v + 0.5) / 2) : y.map((v) => v + 0.1), eta = mu.map((m) => (family === 'binomial' ? Math.log(m / (1 - m)) : Math.log(m))), beta: number[] = new Array(p).fill(0), dev = Infinity, conv = false, it = 0, cov: Mat = [], rank = p, alias = false;
  const devi = () => y.reduce((s, v, i) => s + (family === 'binomial' ? -2 * (v ? Math.log(Math.max(mu[i], 1e-300)) : Math.log(Math.max(1 - mu[i], 1e-300))) : 2 * ((v > 0 ? v * Math.log(v / mu[i]) : 0) - (v - mu[i]))), 0);
  for (it = 1; it <= 60; it++) {
    const w = mu.map((m) => Math.max(1e-12, family === 'binomial' ? m * (1 - m) : m)), z = eta.map((e, i) => e + (y[i] - mu[i]) / w[i]), A = X.map((r, i) => r.map((v) => v * Math.sqrt(w[i]))), b = z.map((v, i) => v * Math.sqrt(w[i])); if (ridge > 0) for (let j = 1; j < p; j++) { A.push(Array.from({ length: p }, (_, k) => (k === j ? Math.sqrt(ridge) : 0))); b.push(0); }
    const f = lstsq(A, b, 1e-9); beta = f.x.map((v) => v ?? 0); rank = f.rank; alias = f.rank < p; cov = f.xtxInv; eta = matvec(X, beta); mu = eta.map(inv); const d = devi(); if (Math.abs(d - dev) < 1e-11 * (Math.abs(d) + 0.1)) { conv = true; dev = d; break; } dev = d;
  }
  const sep = family === 'binomial' && ridge === 0 && (dev < 1e-6 || mu.some((m) => m < 1e-9 || m > 1 - 1e-9)), se = beta.map((_, j) => Math.sqrt(cov[j][j])), zs = beta.map((b, j) => b / se[j]);
  return { beta, se, z: zs, p: zs.map((z) => 2 * normCdf(-Math.abs(z))), mu, eta, deviance: dev, converged: conv && !sep, separation: sep, iterations: it, rank, aliased: alias, n, logLik: family === 'binomial' ? -dev / 2 : y.reduce((s, v, i) => s + v * Math.log(mu[i]) - mu[i] - lgamma(v + 1), 0) };
}
export { mean, variance, quantile, solve };

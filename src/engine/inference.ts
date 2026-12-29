import type { Rng } from './rng';
import { betaQuantile, chi2Quantile, chi2Tail, dist, fTail, tQuantile, tTail } from './distributions';
import { gammaPQ, normCdf, normQ, lgamma, solveMonotone } from './special';
import { integrate } from './calculus';

export type Alt = 'two-sided' | 'greater' | 'less';
export const mean = (x: number[]) => { let s = 0; for (const v of x) s += v; return s / x.length; };
/** Sample variance with n − 1, computed with the corrected two-pass formula. */
export const variance = (x: number[]) => { const n = x.length; if (n < 2) return NaN; const m = mean(x); let s = 0, c = 0; for (const v of x) { s += (v - m) ** 2; c += v - m; } return (s - (c * c) / n) / (n - 1); };
export const sd = (x: number[]) => Math.sqrt(variance(x));
/** Quantile, type 7 (the default in R and NumPy). */
export const quantile = (x: number[], p: number, sorted = false) => { const s = sorted ? x : x.slice().sort((a, b) => a - b); const h = (s.length - 1) * p, i = Math.floor(h); return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[i]; };
export const median = (x: number[]) => quantile(x, 0.5);
const need = (c: boolean, m: string) => { if (!c) throw new Error(m); };
const okLevel = (l: number) => need(l > 0 && l < 1, 'The confidence level must lie strictly between 0 and 1.');
export const pT = (t: number, df: number, alt: Alt) => (alt === 'two-sided' ? 2 * tTail(Math.abs(t), df) : alt === 'greater' ? tTail(t, df) : tTail(-t, df));
export const pZ = (z: number, alt: Alt) => (alt === 'two-sided' ? 2 * normCdf(-Math.abs(z)) : alt === 'greater' ? normCdf(-z) : normCdf(z));
/** Interval matching the alternative: two-sided, or a one-sided bound. */
const ival = (est: number, se: number, crit: (u: number) => number, level: number, alt: Alt): [number, number] => alt === 'two-sided' ? (() => { const c = crit(1 - (1 - level) / 2) * se; return [est - c, est + c] as [number, number]; })() : alt === 'greater' ? [est - crit(level) * se, Infinity] : [-Infinity, est + crit(level) * se];

export interface TestResult { stat: number; df?: number; df2?: number; p: number; est: number; se: number; ci: [number, number]; extra: Record<string, number>; }
export function tOne(x: number[], mu0 = 0, alt: Alt = 'two-sided', level = 0.95): TestResult {
  need(x.length >= 2, 'A one-sample t-test needs at least two observations.'); okLevel(level); const n = x.length, m = mean(x), s = sd(x), se = s / Math.sqrt(n);
  need(se > 0, 'All observations are identical, so the standard error is 0 and t is undefined.');
  const t = (m - mu0) / se; return { stat: t, df: n - 1, p: pT(t, n - 1, alt), est: m, se, ci: ival(m, se, (u) => tQuantile(u, n - 1), level, alt), extra: { n, mean: m, sd: s, d: (m - mu0) / s } };
}
export function tTwo(x: number[], y: number[], alt: Alt = 'two-sided', level = 0.95, equalVar = false): TestResult {
  need(x.length >= 2 && y.length >= 2, 'Each group needs at least two observations.'); okLevel(level);
  const a = variance(x), b = variance(y), n = x.length, m = y.length, d = mean(x) - mean(y), sp2 = ((n - 1) * a + (m - 1) * b) / (n + m - 2);
  need(sp2 > 0, 'Both groups are constant, so t is undefined.');
  const va = a / n, vb = b / m, se = equalVar ? Math.sqrt(sp2 * (1 / n + 1 / m)) : Math.sqrt(va + vb), df = equalVar ? n + m - 2 : (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (m - 1));
  const t = d / se; return { stat: t, df, p: pT(t, df, alt), est: d, se, ci: ival(d, se, (u) => tQuantile(u, df), level, alt), extra: { n1: n, n2: m, mean1: mean(x), mean2: mean(y), sd1: Math.sqrt(a), sd2: Math.sqrt(b), d: d / Math.sqrt(sp2), g: (d / Math.sqrt(sp2)) * (1 - 3 / (4 * (n + m - 2) - 1)) } };
}
export function tPaired(x: number[], y: number[], alt: Alt = 'two-sided', level = 0.95) { need(x.length === y.length, `Paired data need equal lengths. You entered ${x.length} and ${y.length} values.`); return tOne(x.map((v, i) => v - y[i]), 0, alt, level); }
export function zOne(xbar: number, sigma: number, n: number, mu0: number, alt: Alt = 'two-sided', level = 0.95): TestResult { need(sigma > 0, 'σ must be greater than 0.'); need(Number.isInteger(n) && n >= 1, 'n must be a whole number of at least 1.'); okLevel(level); const se = sigma / Math.sqrt(n), z = (xbar - mu0) / se; return { stat: z, p: pZ(z, alt), est: xbar, se, ci: ival(xbar, se, normQ, level, alt), extra: { n } }; }
const count = (k: number, n: number) => { need(Number.isInteger(k) && Number.isInteger(n) && n >= 1, 'Counts must be whole numbers and n at least 1.'); need(k >= 0 && k <= n, 'Successes must lie between 0 and n.'); };
export type PropCI = { p: number } & Record<'wald' | 'wilson' | 'agresti' | 'exact' | 'jeffreys', [number, number]>;
export function propCI(k: number, n: number, level = 0.95): PropCI {
  count(k, n); okLevel(level); const p = k / n, z = normQ(1 - (1 - level) / 2), a = 1 - level, se = Math.sqrt((p * (1 - p)) / n), z2 = z * z;
  const c = (p + z2 / (2 * n)) / (1 + z2 / n), h = (z / (1 + z2 / n)) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n)), nt = n + z2, pt = (k + z2 / 2) / nt, hac = z * Math.sqrt((pt * (1 - pt)) / nt);
  return { p, wald: [p - z * se, p + z * se], wilson: [Math.max(0, c - h), Math.min(1, c + h)], agresti: [pt - hac, pt + hac], exact: [k === 0 ? 0 : betaQuantile(a / 2, k, n - k + 1), k === n ? 1 : betaQuantile(1 - a / 2, k + 1, n - k)], jeffreys: [k === 0 ? 0 : betaQuantile(a / 2, k + 0.5, n - k + 0.5), k === n ? 1 : betaQuantile(1 - a / 2, k + 0.5, n - k + 0.5)] };
}
export function propTwo(k1: number, n1: number, k2: number, n2: number, alt: Alt = 'two-sided', level = 0.95): TestResult {
  count(k1, n1); count(k2, n2); okLevel(level); const p1 = k1 / n1, p2 = k2 / n2, pool = (k1 + k2) / (n1 + n2); need(pool > 0 && pool < 1, 'Both groups have all successes or all failures, so the pooled test is undefined.');
  const se0 = Math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2)), z = (p1 - p2) / se0, w1 = propCI(k1, n1, level).wilson, w2 = propCI(k2, n2, level).wilson, d = p1 - p2, se = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
  // Newcombe's hybrid score interval
  const nc: [number, number] = [d - Math.sqrt((p1 - w1[0]) ** 2 + (w2[1] - p2) ** 2), d + Math.sqrt((w1[1] - p1) ** 2 + (p2 - w2[0]) ** 2)];
  return { stat: z, p: pZ(z, alt), est: d, se, ci: nc, extra: { p1, p2, pool, rr: p2 > 0 ? p1 / p2 : NaN, or: (k1 * (n2 - k2)) / (k2 * (n1 - k1)), minExpected: Math.min(n1, n2) * Math.min(pool, 1 - pool) } };
}
export function chi2Test(obs: number[][]) {
  const R = obs.length, C = obs[0]?.length ?? 0; need(R >= 2 && C >= 2 && obs.every((r) => r.length === C), 'Enter a table with at least two rows and two columns, all rows the same length.'); need(obs.flat().every((v) => Number.isInteger(v) && v >= 0), 'Cells must be whole-number counts, not percentages.');
  const rs = obs.map((r) => r.reduce((a, b) => a + b, 0)), cs = obs[0].map((_, j) => obs.reduce((a, r) => a + r[j], 0)), N = rs.reduce((a, b) => a + b, 0); need(rs.every((v) => v > 0) && cs.every((v) => v > 0), 'A row or column adds to 0, so its expected counts are 0 and the test is undefined.');
  let x = 0, small = 0; const exp = obs.map((r, i) => r.map((o, j) => { const e = (rs[i] * cs[j]) / N; x += (o - e) ** 2 / e; if (e < 5) small++; return e; }));
  const df = (R - 1) * (C - 1); return { stat: x, df, p: chi2Tail(x, df), expected: exp, v: Math.sqrt(x / (N * Math.min(R - 1, C - 1))), small: small / (R * C), n: N };
}
export function anova(groups: number[][]) {
  need(groups.length >= 2, 'ANOVA needs at least two groups.'); need(groups.every((g) => g.length >= 2), 'Each group needs at least two observations here.');
  const all = groups.flat(), N = all.length, k = groups.length, gm = mean(all), ssb = groups.reduce((s, g) => s + g.length * (mean(g) - gm) ** 2, 0), ssw = groups.reduce((s, g) => s + variance(g) * (g.length - 1), 0); need(ssw > 0, 'There is no variation within groups, so F is undefined.');
  const msb = ssb / (k - 1), msw = ssw / (N - k), F = msb / msw; return { stat: F, df: k - 1, df2: N - k, p: fTail(F, k - 1, N - k), eta2: ssb / (ssb + ssw), omega2: Math.max(0, (ssb - (k - 1) * msw) / (ssb + ssw + msw)), ssb, ssw, msb, msw, means: groups.map(mean), sds: groups.map(sd) };
}
export function corTest(x: number[], y: number[], alt: Alt = 'two-sided', level = 0.95) {
  need(x.length === y.length, `Correlation needs pairs. You entered ${x.length} and ${y.length} values.`); need(x.length >= 4, 'At least four pairs are needed for the interval.'); okLevel(level); const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; });
  need(sxx > 0 && syy > 0, 'A constant variable has no correlation with anything: r is undefined.'); const r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy))), n = x.length, t = r * Math.sqrt((n - 2) / (1 - r * r)), z = Math.atanh(r), c = ival(z, 1 / Math.sqrt(n - 3), normQ, level, alt);
  return { stat: t, df: n - 2, p: Math.abs(r) === 1 ? 0 : pT(t, n - 2, alt), est: r, ci: [Math.tanh(c[0]), Math.tanh(c[1])] as [number, number], n };
}
/** Noncentral t distribution function, by integrating over the chi scale. */
export function nctCdf(t: number, df: number, delta: number): number {
  const lc = Math.log(2) + (df / 2) * Math.log(df / 2) - lgamma(df / 2), g = (s: number) => (s <= 0 ? 0 : Math.exp(lc + (df - 1) * Math.log(s) - (df * s * s) / 2)), m = 1, w = 9 / Math.sqrt(2 * df);
  return Math.min(1, Math.max(0, integrate((s) => normCdf(t * s - delta) * g(s), Math.max(0, m - w), m + w, 1e-11).value));
}
/** Power of a t-test. d is the standardised effect in the direction of the alternative. */
export function powerT(o: { d: number; n1: number; n2?: number; alpha: number; tails: 1 | 2; type: 'one' | 'two' }): number {
  need(o.alpha > 0 && o.alpha < 1, 'α must lie strictly between 0 and 1.'); need(o.n1 >= 2, 'Each group needs at least two observations.'); const two = o.type === 'two', n2 = o.n2 ?? o.n1, df = two ? o.n1 + n2 - 2 : o.n1 - 1, ncp = o.d * (two ? Math.sqrt((o.n1 * n2) / (o.n1 + n2)) : Math.sqrt(o.n1)), c = tQuantile(1 - o.alpha / o.tails, df);
  const up = 1 - nctCdf(c, df, ncp); return o.tails === 2 ? up + nctCdf(-c, df, ncp) : up;
}
/** Smallest first-group size reaching the target power; group two is ratio × that, rounded up. */
export function sampleSizeT(o: { d: number; power: number; alpha: number; tails: 1 | 2; type: 'one' | 'two'; ratio?: number }) {
  need(o.d !== 0, 'With an effect of 0 no sample size reaches the target power.'); need(o.power > o.alpha && o.power < 1, 'Power must lie between α and 1.'); const ra = o.ratio ?? 1, d = o.tails === 2 ? Math.abs(o.d) : o.d; need(d > 0, 'For a one-sided test the effect must point in the tested direction.'); const f = (n: number) => powerT({ d, n1: n, n2: Math.max(2, Math.ceil(n * ra)), alpha: o.alpha, tails: o.tails, type: o.type });
  let hi = 4; while (f(hi) < o.power) { hi *= 2; need(hi < 5e6, 'The required sample is above five million. Check the effect size.'); } let lo = 2; while (lo < hi) { const m = (lo + hi) >> 1; if (f(m) >= o.power) hi = m; else lo = m + 1; }
  const n2 = o.type === 'two' ? Math.max(2, Math.ceil(lo * ra)) : 0; return { n1: lo, n2, total: lo + n2, power: f(lo) };
}
export function mde(n1: number, n2: number, alpha: number, power: number, tails: 1 | 2) { return solveMonotone((d) => powerT({ d, n1, n2, alpha, tails, type: 'two' }) - power, 1e-6, 20, 80); }
export const powerProp = (p1: number, p2: number, n1: number, n2: number, alpha: number) => { const z = normQ(1 - alpha / 2), pb = (n1 * p1 + n2 * p2) / (n1 + n2), s0 = Math.sqrt(pb * (1 - pb) * (1 / n1 + 1 / n2)), s1 = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2), d = Math.abs(p1 - p2); return normCdf((d - z * s0) / s1) + normCdf((-d - z * s0) / s1); };
export function bootstrap(x: number[], stat: (v: number[]) => number, B: number, r: Rng, level = 0.95) {
  need(x.length >= 3, 'The bootstrap needs at least three observations here.'); okLevel(level); const n = x.length, t0 = stat(x), reps: number[] = [], b = new Array(n); for (let i = 0; i < B; i++) { for (let j = 0; j < n; j++) b[j] = x[r.int(n)]; reps.push(stat(b)); }
  const s = reps.slice().sort((a, b) => a - b), a = (1 - level) / 2, pct: [number, number] = [quantile(s, a, true), quantile(s, 1 - a, true)];
  // BCa
  const below = reps.filter((v) => v < t0).length + 0.5 * reps.filter((v) => v === t0).length, z0 = normQ(Math.min(1 - 0.5 / B, Math.max(0.5 / B, below / B))), jk = x.map((_, i) => stat(x.filter((_, j) => j !== i))), jm = mean(jk), num = jk.reduce((s, v) => s + (jm - v) ** 3, 0), den = jk.reduce((s, v) => s + (jm - v) ** 2, 0), acc = den > 0 ? num / (6 * den ** 1.5) : 0, adj = (q: number) => { const z = z0 + normQ(q); return normCdf(z0 + z / (1 - acc * z)); };
  return { est: t0, reps, se: sd(reps), bias: mean(reps) - t0, percentile: pct, basic: [2 * t0 - pct[1], 2 * t0 - pct[0]] as [number, number], bca: [quantile(s, adj(a), true), quantile(s, adj(1 - a), true)] as [number, number] };
}
export function permutation(x: number[], y: number[], B: number, r: Rng, alt: Alt = 'two-sided') {
  need(x.length >= 2 && y.length >= 2, 'Each group needs at least two observations.'); const all = [...x, ...y], n = x.length, d0 = mean(x) - mean(y), tot = all.reduce((a, b) => a + b, 0), reps: number[] = []; let ext = 0; const eps = 1e-12 * (Math.abs(d0) + 1);
  for (let i = 0; i < B; i++) { const a = all.slice(); let s = 0; for (let j = 0; j < n; j++) { const k = j + r.int(a.length - j); [a[j], a[k]] = [a[k], a[j]]; s += a[j]; } const d = s / n - (tot - s) / y.length; reps.push(d); if (alt === 'two-sided' ? Math.abs(d) >= Math.abs(d0) - eps : alt === 'greater' ? d >= d0 - eps : d <= d0 + eps) ext++; }
  const p = (ext + 1) / (B + 1); return { est: d0, p, reps, extreme: ext, mcse: Math.sqrt((p * (1 - p)) / B) };
}
export function adjustP(p: number[]) {
  need(p.length >= 1 && p.every((v) => v >= 0 && v <= 1), 'Every p-value must lie between 0 and 1.'); const m = p.length, o = p.map((_, i) => i).sort((a, b) => p[a] - p[b]), holm = new Array(m), bh = new Array(m), by = new Array(m); let run = 0; o.forEach((i, r) => { run = Math.max(run, Math.min(1, (m - r) * p[i])); holm[i] = run; });
  const H = p.reduce((s, _, i) => s + 1 / (i + 1), 0); let c = 1, d = 1; for (let r = m - 1; r >= 0; r--) { const i = o[r]; c = Math.min(c, (p[i] * m) / (r + 1)); d = Math.min(d, (p[i] * m * H) / (r + 1)); bh[i] = c; by[i] = d; } return { bonferroni: p.map((v) => Math.min(1, v * m)), holm: holm as number[], bh: bh as number[], by: by as number[] };
}
export const varCI = (x: number[], level = 0.95): [number, number] => { const n = x.length, v = variance(x), a = 1 - level; return [((n - 1) * v) / chi2Quantile(1 - a / 2, n - 1), ((n - 1) * v) / chi2Quantile(a / 2, n - 1)]; };
export function leveneBF(groups: number[][]) { return anova(groups.map((g) => { const m = median(g); return g.map((v) => Math.abs(v - m)); })); }
export function parseNumbers(s: string, min = 1): number[] { const t = s.split(/[\s,;]+/).filter(Boolean); const bad = t.find((v) => !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v)); need(!bad, `"${bad}" is not a number. Missing values such as NA must be removed on purpose, not silently.`); need(t.length >= min, `Enter at least ${min} numbers.`); need(t.length <= 5000, 'Please enter at most 5,000 numbers.'); return t.map(Number); }
void dist; void gammaPQ;

import type { Rng } from './rng';
import { betaPQ, gammaPQ, lbeta, lchoose, lgamma, normCdf, normPdf, normQ, solveMonotone } from './special';

export interface ParamDef { key: string; label: string; tex: string; min: number; max: number; step: number; def: number; integer?: boolean; }
export interface Dist {
  id: string; name: string; kind: 'discrete' | 'continuous';
  params: ParamDef[];
  tex: string; support: string; uses: string; assumptions: string; limits: string; convention?: string; shape: string;
  meanTex: string; varTex: string;
  valid(p: number[]): string | null;
  /** density or mass */ pdf(x: number, p: number[]): number;
  cdf(x: number, p: number[]): number;
  /** upper tail P(X > x), computed directly where that matters */ sf(x: number, p: number[]): number;
  q(u: number, p: number[]): number;
  mean(p: number[]): number; variance(p: number[]): number;
  sample(r: Rng, p: number[]): number;
  range(p: number[]): [number, number];
  scipy: string;
}
const P = (key: string, label: string, tex: string, min: number, max: number, step: number, def: number, integer = false): ParamDef => ({ key, label, tex, min, max, step, def, integer });
const pos = (n: string, v: number) => (v > 0 && Number.isFinite(v) ? null : `${n} must be greater than 0.`);
const prob = (v: number, open = false) => (open ? v > 0 && v <= 1 : v >= 0 && v <= 1) ? null : `p must lie ${open ? 'in (0, 1]' : 'between 0 and 1'}.`;
const int = (n: string, v: number, min = 0) => (Number.isInteger(v) && v >= min ? null : `${n} must be a whole number of at least ${min}.`);
const first = (...c: (string | null)[]) => c.find((x) => x) ?? null;

/** Quantile of a continuous law from cdf and sf, bracketed then refined. */
function qCont(u: number, lo: number, hi: number, cdf: (x: number) => number, sf: (x: number) => number): number {
  if (!(u >= 0 && u <= 1)) return NaN;
  if (u === 0) return lo;
  if (u === 1) return hi;
  let a = Number.isFinite(lo) ? lo : -1, b = Number.isFinite(hi) ? hi : Math.max(1, a + 1);
  if (!Number.isFinite(lo)) while (cdf(a) > u) a *= 2;
  if (!Number.isFinite(hi)) while (cdf(b) < u && b < 1e300) b *= 2;
  if (lo === 0 && u < 0.5) { let t = b; while (cdf(t) > u && t > 1e-300) { b = t; t /= 4; } a = t > 1e-300 ? t : 0; }
  const f = u < 0.5 ? (x: number) => cdf(x) - u : (x: number) => 1 - u - sf(x);
  return solveMonotone(f, a, b);
}
/** Smallest integer k with cdf(k) >= u. */
function qDisc(u: number, lo: number, hi: number, cdf: (k: number) => number): number {
  if (!(u >= 0 && u <= 1)) return NaN;
  if (u === 1) return hi;
  let a = lo, b = Number.isFinite(hi) ? hi : Math.max(1, lo + 1);
  if (!Number.isFinite(hi)) while (cdf(b) < u) b = b * 2 + 1;
  const eps = 1e-13;
  while (a < b) { const m = Math.floor((a + b) / 2); if (cdf(m) >= u * (1 - eps)) b = m; else a = m + 1; }
  return a;
}
const rangeOf = (d: Pick<Dist, 'q'>, p: number[], lo = 0.001, hi = 0.999): [number, number] => [d.q(lo, p), d.q(hi, p)];

const list: Dist[] = [];
const add = (d: Omit<Dist, 'range' | 'q'> & Partial<Pick<Dist, 'range' | 'q'>> & { lo?: (p: number[]) => number; hi?: (p: number[]) => number }) => {
  const lo = d.lo ?? (() => 0), hi = d.hi ?? (() => Infinity);
  const full = d as Dist;
  if (!d.q) full.q = d.kind === 'discrete'
    ? (u, p) => qDisc(u, lo(p), hi(p), (k) => d.cdf(k, p))
    : (u, p) => qCont(u, lo(p), hi(p), (x) => d.cdf(x, p), (x) => d.sf(x, p));
  if (!d.range) full.range = (p) => rangeOf(full, p);
  list.push(full);
};
const isK = (x: number) => Number.isInteger(x);

/* ---------- discrete ---------- */
const binomPmf = (k: number, n: number, p: number) => {
  if (!isK(k) || k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p));
};
const binomCdf = (x: number, n: number, p: number): [number, number] => {
  const k = Math.floor(x);
  if (k < 0) return [0, 1];
  if (k >= n) return [1, 0];
  if (p === 0) return [1, 0];
  if (p === 1) return [0, 1];
  const [a, b] = betaPQ(k + 1, n - k, p);
  return [b, a];
};
add({
  id: 'bernoulli', name: 'Bernoulli', kind: 'discrete', scipy: 'bernoulli(p)',
  params: [P('p', 'Success probability', 'p', 0, 1, 0.01, 0.3)],
  tex: 'P(X=k)=p^k(1-p)^{1-k}', support: '\\{0,1\\}', meanTex: 'p', varTex: 'p(1-p)',
  shape: 'Two bars. Balanced at p = 0.5 and most variable there.',
  uses: 'One yes/no outcome: a single vote, a defect, a click.', assumptions: 'Exactly two outcomes and one fixed success probability.',
  limits: 'Says nothing about how repeated trials relate to each other.',
  valid: ([p]) => prob(p), pdf: (x, [p]) => binomPmf(x, 1, p), cdf: (x, [p]) => binomCdf(x, 1, p)[0], sf: (x, [p]) => binomCdf(x, 1, p)[1],
  mean: ([p]) => p, variance: ([p]) => p * (1 - p), sample: (r, [p]) => r.bernoulli(p), hi: () => 1, range: () => [0, 1],
});
add({
  id: 'binomial', name: 'Binomial', kind: 'discrete', scipy: 'binom(n, p)',
  params: [P('n', 'Trials', 'n', 1, 200, 1, 20, true), P('p', 'Success probability', 'p', 0, 1, 0.01, 0.4)],
  tex: 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}', support: '\\{0,1,\\dots,n\\}', meanTex: 'np', varTex: 'np(1-p)',
  shape: 'Single hump near np. Right-skewed for p < 0.5, left-skewed for p > 0.5.',
  uses: 'Number of successes in a fixed number of independent trials.', assumptions: 'Fixed n, independent trials, same p each time.',
  limits: 'Clustering or varying p makes real counts more spread out than this law allows (overdispersion).',
  valid: ([n, p]) => first(int('n', n, 1), prob(p)), pdf: (x, [n, p]) => binomPmf(x, n, p), cdf: (x, [n, p]) => binomCdf(x, n, p)[0], sf: (x, [n, p]) => binomCdf(x, n, p)[1],
  mean: ([n, p]) => n * p, variance: ([n, p]) => n * p * (1 - p),
  sample: (r, [n, p]) => { let s = 0; for (let i = 0; i < n; i++) s += r.bernoulli(p); return s; }, hi: ([n]) => n,
});
add({
  id: 'geometric', name: 'Geometric', kind: 'discrete', scipy: 'geom(p)',
  params: [P('p', 'Success probability', 'p', 0.02, 1, 0.01, 0.25)],
  tex: 'P(X=k)=(1-p)^{k-1}p', support: '\\{1,2,3,\\dots\\}', meanTex: '\\frac1p', varTex: '\\frac{1-p}{p^2}',
  shape: 'Always highest at 1 and decays by the same ratio each step.',
  convention: 'Here X counts trials up to and including the first success, so it starts at 1. R\'s dgeom counts failures before the first success and starts at 0.',
  uses: 'Waiting time, in trials, until something first happens.', assumptions: 'Independent trials with a constant success probability.',
  limits: 'Memoryless: it cannot describe learning, ageing or fatigue.',
  valid: ([p]) => prob(p, true), pdf: (x, [p]) => (isK(x) && x >= 1 ? p * Math.pow(1 - p, x - 1) : 0),
  cdf: (x, [p]) => (x < 1 ? 0 : p === 1 ? 1 : -Math.expm1(Math.floor(x) * Math.log1p(-p))), sf: (x, [p]) => (x < 1 ? 1 : Math.pow(1 - p, Math.floor(x))),
  mean: ([p]) => 1 / p, variance: ([p]) => (1 - p) / (p * p), sample: (r, [p]) => (p === 1 ? 1 : Math.max(1, Math.ceil(Math.log(r.next()) / Math.log1p(-p)))), lo: () => 1,
});
add({
  id: 'negative-binomial', name: 'Negative binomial', kind: 'discrete', scipy: 'nbinom(r, p)',
  params: [P('r', 'Target successes', 'r', 1, 40, 1, 5, true), P('p', 'Success probability', 'p', 0.05, 1, 0.01, 0.4)],
  tex: 'P(X=k)=\\binom{k+r-1}{k}p^r(1-p)^k', support: '\\{0,1,2,\\dots\\}', meanTex: '\\frac{r(1-p)}{p}', varTex: '\\frac{r(1-p)}{p^2}',
  shape: 'Right-skewed hump. The variance is always larger than the mean when p < 1.',
  convention: 'Here X counts failures before the r-th success. Some books count total trials instead, which adds r to every value.',
  uses: 'Counts that vary more than a Poisson allows.', assumptions: 'Independent trials, constant p, stop at the r-th success.',
  limits: 'In count regression it is used as a flexible shape; a good fit does not mean the stopping story is true.',
  valid: ([r, p]) => first(int('r', r, 1), prob(p, true)),
  pdf: (x, [r, p]) => (!isK(x) || x < 0 ? 0 : p === 1 ? (x === 0 ? 1 : 0) : Math.exp(lchoose(x + r - 1, x) + r * Math.log(p) + x * Math.log1p(-p))),
  cdf: (x, [r, p]) => (x < 0 ? 0 : betaPQ(r, Math.floor(x) + 1, p)[0]), sf: (x, [r, p]) => (x < 0 ? 1 : betaPQ(r, Math.floor(x) + 1, p)[1]),
  mean: ([r, p]) => (r * (1 - p)) / p, variance: ([r, p]) => (r * (1 - p)) / (p * p),
  sample: (g, [r, p]) => { let s = 0; for (let i = 0; i < r; i++) s += p === 1 ? 0 : Math.floor(Math.log(g.next()) / Math.log1p(-p)); return s; },
});
const poisCdf = (x: number, l: number): [number, number] => (x < 0 ? [0, 1] : (([a, b]) => [b, a] as [number, number])(gammaPQ(Math.floor(x) + 1, l)));
add({
  id: 'poisson', name: 'Poisson', kind: 'discrete', scipy: 'poisson(λ)',
  params: [P('l', 'Mean count (rate × exposure)', '\\lambda', 0.1, 80, 0.1, 4)],
  tex: 'P(X=k)=\\frac{\\lambda^k e^{-\\lambda}}{k!}', support: '\\{0,1,2,\\dots\\}', meanTex: '\\lambda', varTex: '\\lambda',
  shape: 'Right-skewed for small λ and close to a normal curve for large λ.',
  uses: 'Counts of events in a fixed window: calls per hour, faults per kilometre.', assumptions: 'Events occur independently at a constant average rate.',
  limits: 'Forces variance = mean. Real counts often break this.',
  valid: ([l]) => pos('λ', l), pdf: (x, [l]) => (isK(x) && x >= 0 ? Math.exp(x * Math.log(l) - l - lgamma(x + 1)) : 0),
  cdf: (x, [l]) => poisCdf(x, l)[0], sf: (x, [l]) => poisCdf(x, l)[1], mean: ([l]) => l, variance: ([l]) => l,
  sample: (r, [l]) => { let k = 0, t = r.exponential(); while (t < l) { k++; t += r.exponential(); } return k; },
});
const hyperPmf = (k: number, N: number, K: number, n: number) => (!isK(k) || k < Math.max(0, n + K - N) || k > Math.min(n, K) ? 0 : Math.exp(lchoose(K, k) + lchoose(N - K, n - k) - lchoose(N, n)));
const hyperSum = (a: number, b: number, N: number, K: number, n: number) => { let s = 0; for (let k = a; k <= b; k++) s += hyperPmf(k, N, K, n); return Math.min(1, s); };
add({
  id: 'hypergeometric', name: 'Hypergeometric', kind: 'discrete', scipy: 'hypergeom(N, K, n)',
  params: [P('N', 'Population size', 'N', 2, 500, 1, 60, true), P('K', 'Successes in population', 'K', 0, 500, 1, 24, true), P('n', 'Draws', 'n', 1, 500, 1, 15, true)],
  tex: 'P(X=k)=\\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}', support: '\\{\\max(0,n+K-N),\\dots,\\min(n,K)\\}', meanTex: 'n\\frac KN', varTex: 'n\\frac KN\\left(1-\\frac KN\\right)\\frac{N-n}{N-1}',
  shape: 'Like a binomial but narrower, by the finite-population factor.',
  convention: 'Argument order differs between software: SciPy uses (population, successes, draws); R uses (successes, failures, draws).',
  uses: 'Sampling without replacement: audits, card hands, Fisher\'s exact test.', assumptions: 'Every subset of n items is equally likely.',
  limits: 'Needs the population counts to be known exactly.',
  valid: ([N, K, n]) => first(int('N', N, 2), int('K', K), int('n', n, 1), K > N ? 'K cannot exceed N.' : null, n > N ? 'n cannot exceed N.' : null),
  pdf: (x, [N, K, n]) => hyperPmf(x, N, K, n),
  cdf: (x, [N, K, n]) => { const k = Math.floor(x), lo = Math.max(0, n + K - N), hi = Math.min(n, K); return k < lo ? 0 : k >= hi ? 1 : hyperSum(lo, k, N, K, n); },
  sf: (x, [N, K, n]) => { const k = Math.floor(x), lo = Math.max(0, n + K - N), hi = Math.min(n, K); return k < lo ? 1 : k >= hi ? 0 : hyperSum(k + 1, hi, N, K, n); },
  mean: ([N, K, n]) => (n * K) / N, variance: ([N, K, n]) => ((n * K) / N) * (1 - K / N) * ((N - n) / (N - 1)),
  sample: (r, [N, K, n]) => { let s = 0, k = K; for (let i = 0; i < n; i++) if (r.next() < k / (N - i)) { s++; k--; } return s; },
  lo: ([N, K, n]) => Math.max(0, n + K - N), hi: ([, K, n]) => Math.min(n, K),
});
add({
  id: 'discrete-uniform', name: 'Discrete uniform', kind: 'discrete', scipy: 'randint(a, b+1)',
  params: [P('a', 'Smallest value', 'a', -50, 50, 1, 1, true), P('b', 'Largest value', 'b', -50, 100, 1, 6, true)],
  tex: 'P(X=k)=\\frac{1}{b-a+1}', support: '\\{a,a+1,\\dots,b\\}', meanTex: '\\frac{a+b}{2}', varTex: '\\frac{(b-a+1)^2-1}{12}',
  shape: 'Flat: every value has the same probability.', convention: 'Both ends are included here. NumPy\'s and SciPy\'s randint exclude the upper end.',
  uses: 'Fair dice, random indices, lottery draws.', assumptions: 'Equal probability for each integer.', limits: 'Equal likelihood is an assumption to test, not a default for ignorance.',
  valid: ([a, b]) => first(Number.isInteger(a) && Number.isInteger(b) ? null : 'a and b must be whole numbers.', b < a ? 'b must be at least a.' : null),
  pdf: (x, [a, b]) => (isK(x) && x >= a && x <= b ? 1 / (b - a + 1) : 0),
  cdf: (x, [a, b]) => (x < a ? 0 : x >= b ? 1 : (Math.floor(x) - a + 1) / (b - a + 1)), sf: (x, [a, b]) => (x < a ? 1 : x >= b ? 0 : (b - Math.floor(x)) / (b - a + 1)),
  mean: ([a, b]) => (a + b) / 2, variance: ([a, b]) => ((b - a + 1) ** 2 - 1) / 12, sample: (r, [a, b]) => a + r.int(b - a + 1), lo: ([a]) => a, hi: ([, b]) => b, range: ([a, b]) => [a, b],
});

/* ---------- continuous ---------- */
add({
  id: 'uniform', name: 'Uniform', kind: 'continuous', scipy: 'uniform(a, b−a)',
  params: [P('a', 'Lower end', 'a', -10, 10, 0.1, 0), P('b', 'Upper end', 'b', -10, 20, 0.1, 1)],
  tex: 'f(x)=\\frac{1}{b-a}', support: '[a,b]', meanTex: '\\frac{a+b}{2}', varTex: '\\frac{(b-a)^2}{12}',
  shape: 'A flat box. The density exceeds 1 whenever b − a < 1, which is allowed: density is not probability.',
  uses: 'Rounding error, random numbers, a reference for p-values under a true null.', assumptions: 'All sub-intervals of equal length are equally likely.',
  limits: 'Not invariant: uniform in x is not uniform in x² or log x.', convention: 'SciPy uses loc = a and scale = b − a.',
  valid: ([a, b]) => (b > a ? null : 'b must be greater than a.'), pdf: (x, [a, b]) => (x >= a && x <= b ? 1 / (b - a) : 0),
  cdf: (x, [a, b]) => Math.min(1, Math.max(0, (x - a) / (b - a))), sf: (x, [a, b]) => Math.min(1, Math.max(0, (b - x) / (b - a))), q: (u, [a, b]) => a + u * (b - a),
  mean: ([a, b]) => (a + b) / 2, variance: ([a, b]) => (b - a) ** 2 / 12, sample: (r, [a, b]) => r.uniform(a, b), range: ([a, b]) => [a - 0.15 * (b - a), b + 0.15 * (b - a)],
});
const N_ = {
  tex: 'f(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-(x-\\mu)^2/(2\\sigma^2)}', support: '(-\\infty,\\infty)',
  uses: 'Measurement error, averages of many small effects, sampling distributions in large samples.',
  assumptions: 'Symmetric, with tails that fall off very fast.', limits: 'Badly understates extremes for heavy-tailed quantities such as incomes or returns.',
};
add({
  id: 'normal', name: 'Normal', kind: 'continuous', scipy: 'norm(μ, σ)', ...N_, meanTex: '\\mu', varTex: '\\sigma^2',
  params: [P('m', 'Mean', '\\mu', -20, 20, 0.1, 0), P('s', 'Standard deviation', '\\sigma', 0.1, 10, 0.1, 1.5)],
  shape: 'Symmetric bell. About 68% of probability lies within one σ and 95% within 1.96σ.', convention: 'The second parameter here is the standard deviation σ, not the variance σ².',
  valid: ([, s]) => pos('σ', s), pdf: (x, [m, s]) => normPdf((x - m) / s) / s, cdf: (x, [m, s]) => normCdf((x - m) / s), sf: (x, [m, s]) => normCdf((m - x) / s),
  q: (u, [m, s]) => m + s * normQ(u), mean: ([m]) => m, variance: ([, s]) => s * s, sample: (r, [m, s]) => r.normal(m, s),
});
add({
  id: 'standard-normal', name: 'Standard normal', kind: 'continuous', scipy: 'norm(0, 1)', ...N_, tex: '\\varphi(z)=\\frac{1}{\\sqrt{2\\pi}}\\,e^{-z^2/2}', meanTex: '0', varTex: '1', params: [],
  shape: 'The reference bell curve used for z-scores.', uses: 'z-scores, z-tests, reading other normals after standardising.', valid: () => null,
  pdf: (x) => normPdf(x), cdf: (x) => normCdf(x), sf: (x) => normCdf(-x), q: (u) => normQ(u), mean: () => 0, variance: () => 1, sample: (r) => r.normal(),
});
add({
  id: 'exponential', name: 'Exponential', kind: 'continuous', scipy: 'expon(scale=1/λ)',
  params: [P('l', 'Rate', '\\lambda', 0.05, 10, 0.05, 1)], tex: 'f(x)=\\lambda e^{-\\lambda x}', support: '[0,\\infty)', meanTex: '\\frac1\\lambda', varTex: '\\frac1{\\lambda^2}',
  shape: 'Highest at zero, then steady proportional decay.', convention: 'Rate λ is used here (events per unit time). Many tools use the scale θ = 1/λ (time per event).',
  uses: 'Waiting time between events of a Poisson process.', assumptions: 'Constant hazard: the chance of the event does not depend on time already waited.',
  limits: 'Memoryless, so unsuitable for things that wear out.', valid: ([l]) => pos('λ', l),
  pdf: (x, [l]) => (x < 0 ? 0 : l * Math.exp(-l * x)), cdf: (x, [l]) => (x < 0 ? 0 : -Math.expm1(-l * x)), sf: (x, [l]) => (x < 0 ? 1 : Math.exp(-l * x)), q: (u, [l]) => -Math.log1p(-u) / l,
  mean: ([l]) => 1 / l, variance: ([l]) => 1 / (l * l), sample: (r, [l]) => r.exponential(l),
});
add({
  id: 'gamma', name: 'Gamma', kind: 'continuous', scipy: 'gamma(k, scale=θ)',
  params: [P('k', 'Shape', 'k', 0.1, 30, 0.1, 3), P('t', 'Scale', '\\theta', 0.1, 10, 0.1, 1)],
  tex: 'f(x)=\\frac{x^{k-1}e^{-x/\\theta}}{\\Gamma(k)\\,\\theta^k}', support: '(0,\\infty)', meanTex: 'k\\theta', varTex: 'k\\theta^2',
  shape: 'Unbounded at zero for k < 1, exponential at k = 1, a skewed hump for k > 1.', convention: 'Shape k and scale θ here. The rate form uses β = 1/θ; confusing the two inverts the mean.',
  uses: 'Waiting time for several events, rainfall amounts, prior for a Poisson rate.', assumptions: 'Positive, right-skewed, with constant coefficient of variation 1/√k.',
  limits: 'Tail is thinner than lognormal or Pareto tails.', valid: ([k, t]) => first(pos('k', k), pos('θ', t)),
  pdf: (x, [k, t]) => (x < 0 ? 0 : x === 0 ? (k < 1 ? Infinity : k === 1 ? 1 / t : 0) : Math.exp((k - 1) * Math.log(x / t) - x / t - lgamma(k)) / t),
  cdf: (x, [k, t]) => gammaPQ(k, Math.max(0, x) / t)[0], sf: (x, [k, t]) => gammaPQ(k, Math.max(0, x) / t)[1], mean: ([k, t]) => k * t, variance: ([k, t]) => k * t * t, sample: (r, [k, t]) => r.gamma(k, t),
});
add({
  id: 'beta', name: 'Beta', kind: 'continuous', scipy: 'beta(α, β)',
  params: [P('a', 'First shape', '\\alpha', 0.1, 50, 0.1, 2), P('b', 'Second shape', '\\beta', 0.1, 50, 0.1, 5)],
  tex: 'f(x)=\\frac{x^{\\alpha-1}(1-x)^{\\beta-1}}{B(\\alpha,\\beta)}', support: '(0,1)', meanTex: '\\frac{\\alpha}{\\alpha+\\beta}', varTex: '\\frac{\\alpha\\beta}{(\\alpha+\\beta)^2(\\alpha+\\beta+1)}',
  shape: 'U-shaped, flat, J-shaped or a hump, depending on α and β.', uses: 'Uncertainty about a proportion; the conjugate prior for the binomial.',
  assumptions: 'Values strictly between 0 and 1.', limits: 'Cannot place probability exactly on 0 or 1.', valid: ([a, b]) => first(pos('α', a), pos('β', b)),
  pdf: (x, [a, b]) => (x < 0 || x > 1 ? 0 : x === 0 ? (a < 1 ? Infinity : a === 1 ? b : 0) : x === 1 ? (b < 1 ? Infinity : b === 1 ? a : 0) : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - lbeta(a, b))),
  cdf: (x, [a, b]) => betaPQ(a, b, x)[0], sf: (x, [a, b]) => betaPQ(a, b, x)[1], mean: ([a, b]) => a / (a + b), variance: ([a, b]) => (a * b) / ((a + b) ** 2 * (a + b + 1)),
  sample: (r, [a, b]) => r.beta(a, b), hi: () => 1, range: () => [0, 1],
});
const tCdf = (x: number, v: number): [number, number] => {
  if (!Number.isFinite(x)) return x > 0 ? [1, 0] : [0, 1];
  const t = 0.5 * betaPQ(v / 2, 0.5, v / (v + x * x))[0];
  return x > 0 ? [1 - t, t] : [t, 1 - t];
};
add({
  id: 'student-t', name: "Student's t", kind: 'continuous', scipy: 't(ν)',
  params: [P('v', 'Degrees of freedom', '\\nu', 0.5, 100, 0.5, 4)],
  tex: 'f(x)=\\frac{\\Gamma(\\frac{\\nu+1}{2})}{\\sqrt{\\nu\\pi}\\,\\Gamma(\\frac\\nu2)}\\left(1+\\frac{x^2}{\\nu}\\right)^{-\\frac{\\nu+1}{2}}', support: '(-\\infty,\\infty)',
  meanTex: '0\\ (\\nu>1),\\ \\text{else undefined}', varTex: '\\frac{\\nu}{\\nu-2}\\ (\\nu>2);\\ \\infty\\ (1<\\nu\\le2)',
  shape: 'A bell with heavier tails than the normal; approaches the normal as ν grows. ν = 1 is the Cauchy law, which has no mean.',
  uses: 'Inference on means when σ is estimated.', assumptions: 'As a test statistic: independent normal observations.', limits: 'Mean undefined for ν ≤ 1; variance infinite for 1 < ν ≤ 2.',
  valid: ([v]) => pos('ν', v), pdf: (x, [v]) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - ((v + 1) / 2) * Math.log1p((x * x) / v)),
  cdf: (x, [v]) => tCdf(x, v)[0], sf: (x, [v]) => tCdf(x, v)[1],
  q: (u, [v]) => { if (u === 0.5) return 0; if (u < 0.5) return -qCont(1 - u, 0, Infinity, (x) => tCdf(x, v)[0], (x) => tCdf(x, v)[1]); return qCont(u, 0, Infinity, (x) => tCdf(x, v)[0], (x) => tCdf(x, v)[1]); },
  mean: ([v]) => (v > 1 ? 0 : NaN), variance: ([v]) => (v > 2 ? v / (v - 2) : v > 1 ? Infinity : NaN), sample: (r, [v]) => r.t(v),
  range: ([v]) => { const h = Math.min(12, Math.max(4, tQuantile(0.99, v))); return [-h, h]; },
});
add({
  id: 'chi-square', name: 'Chi-square', kind: 'continuous', scipy: 'chi2(ν)', params: [P('v', 'Degrees of freedom', '\\nu', 1, 60, 1, 5)],
  tex: 'f(x)=\\frac{x^{\\nu/2-1}e^{-x/2}}{2^{\\nu/2}\\Gamma(\\nu/2)}', support: '(0,\\infty)', meanTex: '\\nu', varTex: '2\\nu',
  shape: 'Right-skewed; the skew fades slowly as ν grows.', uses: 'Variance estimates, goodness of fit, likelihood-ratio tests.', assumptions: 'A sum of ν squared independent standard normals.',
  limits: 'As an approximation for count tables it needs reasonably large expected counts.', valid: ([v]) => pos('ν', v),
  pdf: (x, [v]) => (x < 0 ? 0 : x === 0 ? (v < 2 ? Infinity : v === 2 ? 0.5 : 0) : Math.exp((v / 2 - 1) * Math.log(x / 2) - x / 2 - lgamma(v / 2)) / 2),
  cdf: (x, [v]) => gammaPQ(v / 2, Math.max(0, x) / 2)[0], sf: (x, [v]) => gammaPQ(v / 2, Math.max(0, x) / 2)[1], mean: ([v]) => v, variance: ([v]) => 2 * v, sample: (r, [v]) => r.gamma(v / 2, 2),
});
const fPQ = (x: number, a: number, b: number): [number, number] => (x <= 0 ? [0, 1] : !Number.isFinite(x) ? [1, 0] : betaPQ(a / 2, b / 2, (a * x) / (a * x + b)));
add({
  id: 'f', name: 'F', kind: 'continuous', scipy: 'f(d1, d2)', params: [P('a', 'Numerator df', 'd_1', 1, 60, 1, 4), P('b', 'Denominator df', 'd_2', 1, 100, 1, 20)],
  tex: 'f(x)=\\frac{1}{B(\\frac{d_1}2,\\frac{d_2}2)}\\left(\\frac{d_1}{d_2}\\right)^{\\frac{d_1}2}x^{\\frac{d_1}2-1}\\left(1+\\frac{d_1}{d_2}x\\right)^{-\\frac{d_1+d_2}2}', support: '(0,\\infty)',
  meanTex: '\\frac{d_2}{d_2-2}\\ (d_2>2)', varTex: '\\frac{2d_2^2(d_1+d_2-2)}{d_1(d_2-2)^2(d_2-4)}\\ (d_2>4)',
  shape: 'Right-skewed with a long tail when d₂ is small.', uses: 'ANOVA and joint tests of regression coefficients.', assumptions: 'A ratio of two independent scaled chi-squares.',
  limits: 'Mean is infinite for d₂ ≤ 2; variance is infinite for 2 < d₂ ≤ 4.', valid: ([a, b]) => first(pos('d₁', a), pos('d₂', b)),
  pdf: (x, [a, b]) => (x < 0 ? 0 : x === 0 ? (a < 2 ? Infinity : a === 2 ? 1 : 0) : Math.exp((a / 2) * Math.log(a / b) + (a / 2 - 1) * Math.log(x) - ((a + b) / 2) * Math.log1p((a * x) / b) - lbeta(a / 2, b / 2))),
  cdf: (x, [a, b]) => fPQ(x, a, b)[0], sf: (x, [a, b]) => fPQ(x, a, b)[1], mean: ([, b]) => (b > 2 ? b / (b - 2) : Infinity),
  variance: ([a, b]) => (b > 4 ? (2 * b * b * (a + b - 2)) / (a * (b - 2) ** 2 * (b - 4)) : b > 2 ? Infinity : NaN), sample: (r, [a, b]) => (r.gamma(a / 2, 2) / a) / (r.gamma(b / 2, 2) / b),
  range: ([a, b]) => [0, Math.min(12, fQuantile(0.99, a, b))],
});
add({
  id: 'lognormal', name: 'Lognormal', kind: 'continuous', scipy: 'lognorm(σ, scale=e^μ)', params: [P('m', 'Mean of log X', '\\mu', -3, 3, 0.05, 0), P('s', 'SD of log X', '\\sigma', 0.05, 2, 0.05, 0.6)],
  tex: 'f(x)=\\frac{1}{x\\sigma\\sqrt{2\\pi}}e^{-(\\ln x-\\mu)^2/(2\\sigma^2)}', support: '(0,\\infty)', meanTex: 'e^{\\mu+\\sigma^2/2}', varTex: '(e^{\\sigma^2}-1)e^{2\\mu+\\sigma^2}',
  shape: 'Right-skewed; mean > median > mode.', convention: 'μ and σ describe log X, not X itself.', uses: 'Incomes, concentrations, products of many positive factors.',
  assumptions: 'log X is normal.', limits: 'Averages of logs estimate the median of X, not its mean.', valid: ([, s]) => pos('σ', s),
  pdf: (x, [m, s]) => (x <= 0 ? 0 : normPdf((Math.log(x) - m) / s) / (x * s)), cdf: (x, [m, s]) => (x <= 0 ? 0 : normCdf((Math.log(x) - m) / s)), sf: (x, [m, s]) => (x <= 0 ? 1 : normCdf((m - Math.log(x)) / s)),
  q: (u, [m, s]) => Math.exp(m + s * normQ(u)), mean: ([m, s]) => Math.exp(m + (s * s) / 2), variance: ([m, s]) => Math.expm1(s * s) * Math.exp(2 * m + s * s), sample: (r, [m, s]) => Math.exp(r.normal(m, s)),
  range: ([m, s]) => [0, Math.exp(m + s * 2.4)],
});
add({
  id: 'weibull', name: 'Weibull', kind: 'continuous', scipy: 'weibull_min(k, scale=λ)', params: [P('k', 'Shape', 'k', 0.3, 10, 0.1, 1.8), P('l', 'Scale', '\\lambda', 0.1, 10, 0.1, 2)],
  tex: 'f(x)=\\frac k\\lambda\\left(\\frac x\\lambda\\right)^{k-1}e^{-(x/\\lambda)^k}', support: '[0,\\infty)', meanTex: '\\lambda\\,\\Gamma(1+\\tfrac1k)', varTex: '\\lambda^2\\left[\\Gamma(1+\\tfrac2k)-\\Gamma(1+\\tfrac1k)^2\\right]',
  shape: 'Falling hazard for k < 1, constant at k = 1 (exponential), rising for k > 1.', convention: 'Here λ is a scale (same units as x), not a rate.', uses: 'Time to failure, wind speeds.',
  assumptions: 'Hazard changes as a power of time.', limits: 'Cannot represent a bathtub-shaped hazard.', valid: ([k, l]) => first(pos('k', k), pos('λ', l)),
  pdf: (x, [k, l]) => (x < 0 ? 0 : x === 0 ? (k < 1 ? Infinity : k === 1 ? 1 / l : 0) : (k / l) * Math.pow(x / l, k - 1) * Math.exp(-Math.pow(x / l, k))),
  cdf: (x, [k, l]) => (x <= 0 ? 0 : -Math.expm1(-Math.pow(x / l, k))), sf: (x, [k, l]) => (x <= 0 ? 1 : Math.exp(-Math.pow(x / l, k))), q: (u, [k, l]) => l * Math.pow(-Math.log1p(-u), 1 / k),
  mean: ([k, l]) => l * Math.exp(lgamma(1 + 1 / k)), variance: ([k, l]) => l * l * (Math.exp(lgamma(1 + 2 / k)) - Math.exp(2 * lgamma(1 + 1 / k))), sample: (r, [k, l]) => l * Math.pow(r.exponential(), 1 / k),
  range: ([k, l]) => [0, l * Math.pow(-Math.log(0.005), 1 / k)],
});
add({
  id: 'laplace', name: 'Laplace', kind: 'continuous', scipy: 'laplace(μ, b)', params: [P('m', 'Location', '\\mu', -10, 10, 0.1, 0), P('b', 'Scale', 'b', 0.1, 10, 0.1, 1)],
  tex: 'f(x)=\\frac{1}{2b}e^{-|x-\\mu|/b}', support: '(-\\infty,\\infty)', meanTex: '\\mu', varTex: '2b^2', shape: 'A sharp peak with straight-line decay on a log scale.',
  uses: 'Errors with occasional large values; the prior that corresponds to the lasso penalty.', assumptions: 'Symmetric exponential tails on both sides.', limits: 'The kink at μ makes some calculus-based methods fail there.',
  convention: 'b is a scale, not a standard deviation: SD = b√2.', valid: ([, b]) => pos('b', b), pdf: (x, [m, b]) => Math.exp(-Math.abs(x - m) / b) / (2 * b),
  cdf: (x, [m, b]) => (x < m ? 0.5 * Math.exp((x - m) / b) : 1 - 0.5 * Math.exp((m - x) / b)), sf: (x, [m, b]) => (x < m ? 1 - 0.5 * Math.exp((x - m) / b) : 0.5 * Math.exp((m - x) / b)),
  q: (u, [m, b]) => (u < 0.5 ? m + b * Math.log(2 * u) : m - b * Math.log(2 * (1 - u))), mean: ([m]) => m, variance: ([, b]) => 2 * b * b, sample: (r, [m, b]) => m + b * (r.exponential() - r.exponential()),
});

export const distributions = list;
export const dist = (id: string): Dist => { const d = list.find((x) => x.id === id); if (!d) throw new Error(`Unknown distribution ${id}`); return d; };
export const tTail = (t: number, df: number) => tCdf(t, df)[1];
export const tQuantile = (u: number, df: number): number => dist('student-t').q(u, [df]);
export const fTail = (x: number, a: number, b: number) => fPQ(x, a, b)[1];
export const fQuantile = (u: number, a: number, b: number): number => dist('f').q(u, [a, b]);
export const chi2Tail = (x: number, v: number) => gammaPQ(v / 2, Math.max(0, x) / 2)[1];
export const chi2Quantile = (u: number, v: number): number => dist('chi-square').q(u, [v]);
export const betaQuantile = (u: number, a: number, b: number): number => dist('beta').q(u, [a, b]);

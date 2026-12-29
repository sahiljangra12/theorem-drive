/** Safe expression parsing, numerical calculus and optimisation. */
export type Fn = (v: Record<string, number>) => number;
const FN: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs, sign: Math.sign };
/** Recursive-descent parser. Input never reaches eval or Function: only listed names work. */
export function parseExpr(src: string, vars: string[] = ['x']): Fn {
  if (src.length > 200) throw new Error('Keep the expression under 200 characters.');
  const toks: string[] = []; const re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-zA-Z][a-zA-Z0-9]*|\*\*|[-+*/^(),])/y; let i = 0; const s = src.trim();
  while (i < s.length) { re.lastIndex = i; const m = re.exec(s); if (!m) { if (/^\s*$/.test(s.slice(i))) break; throw new Error(`Unexpected character "${s[i]}".`); } toks.push(m[1] === '**' ? '^' : m[1]); i = re.lastIndex; }
  if (!toks.length) throw new Error('Enter an expression.');
  let p = 0, depth = 0; const peek = () => toks[p];
  const expect = (t: string) => { if (toks[p] !== t) throw new Error(`Expected "${t}"${toks[p] ? ` but found "${toks[p]}"` : ' at the end'}.`); p++; };
  const add = (): Fn => { let l = mul(); while (peek() === '+' || peek() === '-') { const o = toks[p++], r = mul(), a = l; l = o === '+' ? (v) => a(v) + r(v) : (v) => a(v) - r(v); } return l; };
  const mul = (): Fn => { let l = un(); for (;;) { const t = peek(); if (t === '*' || t === '/') { p++; const r = un(), a = l; l = t === '*' ? (v) => a(v) * r(v) : (v) => a(v) / r(v); } else if (t && (t === '(' || /^[a-zA-Z0-9.]/.test(t))) { const r = pow(), a = l; l = (v) => a(v) * r(v); } else return l; } };
  const un = (): Fn => { if (peek() === '-') { p++; const a = un(); return (v) => -a(v); } if (peek() === '+') { p++; return un(); } return pow(); };
  const pow = (): Fn => { const b = atom(); if (peek() === '^') { p++; const e = un(); return (v) => Math.pow(b(v), e(v)); } return b; };
  const atom = (): Fn => {
    if (++depth > 400) throw new Error('The expression is nested too deeply.');
    const t = toks[p++]; if (t === undefined) throw new Error('The expression ends too early.');
    if (t === '(') { const a = add(); expect(')'); return a; }
    if (/^[\d.]/.test(t)) { const n = Number(t); return () => n; }
    if (Object.hasOwn(FN, t)) { const f = FN[t]; expect('('); const a = add(); expect(')'); return (v) => f(a(v)); }
    if (t === 'pi') return () => Math.PI; if (vars.includes(t)) return (v) => v[t]; if (t === 'e') return () => Math.E;
    throw new Error(`Unknown name "${t}". Use ${vars.join(', ')}, pi, e and functions such as sin, exp, ln, sqrt.`);
  };
  const f = add(); if (p < toks.length) throw new Error(`Unexpected "${toks[p]}".`); return f;
}
/** Derivative by central differences with one Richardson step: error O(h^4). */
export const deriv = (f: (x: number) => number, x: number, h = 1e-3 * Math.max(1, Math.abs(x))) => { const d = (k: number) => (f(x + k) - f(x - k)) / (2 * k); return (4 * d(h / 2) - d(h)) / 3; };
export const deriv2 = (f: (x: number) => number, x: number, h = 3e-3 * Math.max(1, Math.abs(x))) => { const d = (k: number) => (f(x + k) - 2 * f(x) + f(x - k)) / (k * k); return (4 * d(h / 2) - d(h)) / 3; };
export function riemann(f: (x: number) => number, a: number, b: number, n: number, rule: 'left' | 'mid' | 'right' | 'trapezoid' | 'simpson'): number {
  const h = (b - a) / n; let s = 0;
  if (rule === 'simpson') { if (n % 2) throw new Error("Simpson's rule needs an even number of panels."); for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return (s * h) / 3; }
  if (rule === 'trapezoid') { for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 0.5 : 1); return s * h; }
  const o = rule === 'left' ? 0 : rule === 'mid' ? 0.5 : 1; for (let i = 0; i < n; i++) s += f(a + (i + o) * h); return s * h;
}
/** Adaptive Simpson with an error estimate. Returns converged=false when the depth limit is hit. */
export function integrate(f: (x: number) => number, a: number, b: number, tol = 1e-10): { value: number; error: number; converged: boolean } {
  let ok = true, err = 0; const S = (fa: number, fm: number, fb: number, h: number) => (h / 6) * (fa + 4 * fm + fb);
  const rec = (a: number, b: number, fa: number, fm: number, fb: number, w: number, tol: number, d: number): number => {
    const m = (a + b) / 2, l = f((a + m) / 2), r = f((m + b) / 2), L = S(fa, l, fm, m - a), R = S(fm, r, fb, b - m), e = (L + R - w) / 15;
    if (!Number.isFinite(e)) { ok = false; return NaN; }
    if (Math.abs(e) <= tol || d <= 0) { if (Math.abs(e) > tol) ok = false; err += Math.abs(e); return L + R + e; }
    return rec(a, m, fa, l, fm, L, tol / 2, d - 1) + rec(m, b, fm, r, fb, R, tol / 2, d - 1);
  };
  let tot = 0; const N = 8; for (let i = 0; i < N; i++) { const p = a + ((b - a) * i) / N, q = a + ((b - a) * (i + 1)) / N, fa = f(p), fm = f((p + q) / 2), fb = f(q); tot += rec(p, q, fa, fm, fb, S(fa, fm, fb, q - p), tol / N, 24); }
  return { value: tot, error: err, converged: ok && Number.isFinite(tot) };
}

export interface Objective { id: string; name: string; tex: string; gradTex: string; f(x: number, y: number): number; g(x: number, y: number): [number, number]; H(x: number, y: number): [number, number, number]; box: [number, number, number, number]; start: [number, number]; lr: number; minimum: string; convex: string; note: string; }
const ls = (() => { // least squares on a tiny fixed dataset, parameters = (intercept, slope)
  const x = [0, 1, 2, 3, 4], y = [1.1, 1.9, 3.2, 3.8, 5.1], n = 5;
  return { f: (a: number, b: number) => x.reduce((s, xi, i) => s + (y[i] - a - b * xi) ** 2, 0) / (2 * n), g: (a: number, b: number): [number, number] => { let ga = 0, gb = 0; x.forEach((xi, i) => { const r = a + b * xi - y[i]; ga += r / n; gb += (r * xi) / n; }); return [ga, gb]; }, H: (): [number, number, number] => [1, 2, 6] };
})();
export const objectives: Objective[] = [
  { id: 'bowl', name: 'Round quadratic', tex: 'f=\\tfrac12(x^2+y^2)', gradTex: '\\nabla f=(x,\\;y)', f: (x, y) => 0.5 * (x * x + y * y), g: (x, y) => [x, y], H: () => [1, 0, 1], box: [-4, 4, -4, 4], start: [-3.2, 2.6], lr: 0.2, minimum: 'Global minimum 0 at (0, 0).', convex: 'Strongly convex: gradient descent converges for any step size below 2.', note: 'Condition number 1, so the negative gradient points straight at the minimum.' },
  { id: 'ill', name: 'Ill-conditioned quadratic', tex: 'f=\\tfrac12(x^2+25y^2)', gradTex: '\\nabla f=(x,\\;25y)', f: (x, y) => 0.5 * (x * x + 25 * y * y), g: (x, y) => [x, 25 * y], H: () => [1, 0, 25], box: [-4, 4, -2, 2], start: [-3.6, 1.2], lr: 0.07, minimum: 'Global minimum 0 at (0, 0).', convex: 'Strongly convex, but the step size must stay below 2/25 = 0.08 or the y direction diverges.', note: 'Condition number 25: steep one way and flat the other, so plain gradient descent zig-zags.' },
  { id: 'ls', name: 'Least squares line fit', tex: 'f=\\tfrac{1}{2n}\\sum_i (y_i-a-b x_i)^2', gradTex: '\\nabla f=\\tfrac1n X^\\top(X\\beta-y)', f: ls.f, g: ls.g, H: ls.H, box: [-2, 4, -0.5, 2.5], start: [-1.2, 2.1], lr: 0.2, minimum: 'Global minimum at a = 1.04, b = 0.99, the ordinary least-squares line.', convex: 'Convex, and strictly so because the x values are not all equal.', note: 'The horizontal axis is the intercept a; the vertical axis is the slope b.' },
  { id: 'saddle', name: 'Saddle', tex: 'f=\\tfrac12(x^2-y^2)+\\tfrac1{20}y^4', gradTex: '\\nabla f=(x,\\;-y+\\tfrac15y^3)', f: (x, y) => 0.5 * (x * x - y * y) + 0.05 * y ** 4, g: (x, y) => [x, -y + 0.2 * y ** 3], H: (_x, y) => [1, 0, -1 + 0.6 * y * y], box: [-3, 3, -3.4, 3.4], start: [-2.6, 0.001], lr: 0.2, minimum: 'Saddle at (0, 0). Minima of −1.25 at (0, ±√5).', convex: 'Not convex. Convergence to a minimum is not guaranteed: starting exactly on y = 0 ends at the saddle.', note: 'Start at y = 0 and then at y = 0.001 to see how a tiny nudge changes the ending.' },
  { id: 'rosen', name: 'Rosenbrock valley', tex: 'f=(1-x)^2+10(y-x^2)^2', gradTex: '\\nabla f=(-2(1-x)-40x(y-x^2),\\;20(y-x^2))', f: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)], H: (x, y) => [2 - 40 * (y - 3 * x * x), -40 * x, 20], box: [-2, 2, -1, 3], start: [-1.4, 1.8], lr: 0.01, minimum: 'Global minimum 0 at (1, 1).', convex: 'Not convex. It has one stationary point, but the curved valley makes progress slow.', note: 'This uses the coefficient 10; the classic version uses 100 and is harder still.' },
  { id: 'himmel', name: 'Four minima (Himmelblau)', tex: 'f=\\tfrac1{20}\\left[(x^2+y-11)^2+(x+y^2-7)^2\\right]', gradTex: '\\nabla f=\\tfrac1{10}\\left(2x(x^2+y-11)+x+y^2-7,\\;x^2+y-11+2y(x+y^2-7)\\right)', f: (x, y) => ((x * x + y - 11) ** 2 + (x + y * y - 7) ** 2) / 20, g: (x, y) => [(2 * x * (x * x + y - 11) + (x + y * y - 7)) / 10, (x * x + y - 11 + 2 * y * (x + y * y - 7)) / 10], H: (x, y) => [(6 * x * x + 2 * y - 21) / 10, (2 * x + 2 * y) / 10, (6 * y * y + 2 * x - 13) / 10], box: [-5, 5, -5, 5], start: [0.2, 0.4], lr: 0.1, minimum: 'Four global minima, all with value 0. One is at (3, 2).', convex: 'Not convex. Which minimum you reach depends on where you start.', note: 'Every minimum here is equally good. In most real problems they are not.' },
];
export type Method = 'gd' | 'momentum' | 'adam' | 'newton' | 'sgd';
export interface OptState { x: number; y: number; k: number; vx: number; vy: number; sx: number; sy: number; status: 'running' | 'converged' | 'diverged' | 'stuck'; }
export const optStart = (x: number, y: number): OptState => ({ x, y, k: 0, vx: 0, vy: 0, sx: 0, sy: 0, status: 'running' });
/** One optimiser step. sgd adds Gaussian gradient noise with SD noise. Stops when |grad| < tol. */
export function optStep(o: Objective, m: Method, lr: number, s: OptState, tol = 1e-6, noise?: () => number): OptState {
  if (s.status !== 'running') return s;
  let [gx, gy] = o.g(s.x, s.y); const n = { ...s, k: s.k + 1 };
  if (Math.hypot(gx, gy) < tol && m !== 'sgd') return { ...s, status: 'converged' };
  if (m === 'sgd' && noise) { gx += noise(); gy += noise(); }
  if (m === 'gd' || m === 'sgd') { n.x -= lr * gx; n.y -= lr * gy; }
  else if (m === 'momentum') { n.vx = 0.9 * s.vx + gx; n.vy = 0.9 * s.vy + gy; n.x -= lr * n.vx; n.y -= lr * n.vy; }
  else if (m === 'adam') { n.vx = 0.9 * s.vx + 0.1 * gx; n.vy = 0.9 * s.vy + 0.1 * gy; n.sx = 0.999 * s.sx + 0.001 * gx * gx; n.sy = 0.999 * s.sy + 0.001 * gy * gy; const a = 1 - 0.9 ** n.k, b = 1 - 0.999 ** n.k; n.x -= (lr * n.vx) / a / (Math.sqrt(n.sx / b) + 1e-8); n.y -= (lr * n.vy) / a / (Math.sqrt(n.sy / b) + 1e-8); }
  else { const [a, b, d] = o.H(s.x, s.y), D = a * d - b * b; if (Math.abs(D) < 1e-12) return { ...s, status: 'stuck' }; n.x -= (d * gx - b * gy) / D; n.y -= (a * gy - b * gx) / D; }
  if (!Number.isFinite(n.x + n.y) || Math.hypot(n.x, n.y) > 1e6) n.status = 'diverged';
  return n;
}

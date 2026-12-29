/** Dense linear algebra for small problems. Least squares uses Householder QR with
 *  column pivoting; no routine forms an explicit inverse to solve a system. */
export type Mat = number[][];
export type Vec = number[];
export const zeros = (r: number, c: number): Mat => Array.from({ length: r }, () => new Array(c).fill(0));
export const eye = (n: number): Mat => zeros(n, n).map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));
export const transpose = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
export const dot = (a: Vec, b: Vec) => { if (a.length !== b.length) throw new Error(`Vectors have different lengths (${a.length} and ${b.length}).`); let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a: Vec) => { const m = Math.max(0, ...a.map(Math.abs)); if (m === 0 || !Number.isFinite(m)) return m; let s = 0; for (const x of a) s += (x / m) ** 2; return m * Math.sqrt(s); };
export function matmul(A: Mat, B: Mat): Mat {
  if (A[0].length !== B.length) throw new Error(`Cannot multiply ${A.length}×${A[0].length} by ${B.length}×${B[0].length}: the inner sizes must match.`);
  const out = zeros(A.length, B[0].length);
  for (let i = 0; i < A.length; i++) for (let k = 0; k < B.length; k++) { const a = A[i][k]; for (let j = 0; j < B[0].length; j++) out[i][j] += a * B[k][j]; }
  return out;
}
export const matvec = (A: Mat, x: Vec): Vec => A.map((r) => dot(r, x));
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function project(a: Vec, b: Vec): { scalar: number; vector: Vec; residual: Vec } | null {
  const bb = dot(b, b); if (bb === 0) return null;
  const c = dot(a, b) / bb, v = b.map((x) => c * x);
  return { scalar: c, vector: v, residual: a.map((x, i) => x - v[i]) };
}
/** Angle in radians, or null when a vector is zero (the angle is then undefined). */
export function angle(a: Vec, b: Vec): number | null {
  const na = norm(a), nb = norm(b); if (na === 0 || nb === 0) return null;
  const u = a.map((x) => x / na), v = b.map((x) => x / nb);
  return 2 * Math.atan2(norm(u.map((x, i) => x - v[i])), norm(u.map((x, i) => x + v[i])));
}
export function det(A: Mat): number {
  const n = A.length; if (A.some((r) => r.length !== n)) throw new Error('A determinant needs a square matrix.');
  const M = A.map((r) => r.slice()); let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (M[p][c] === 0) return 0;
    if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; }
    d *= M[c][c];
    for (let i = c + 1; i < n; i++) { const f = M[i][c] / M[c][c]; for (let j = c; j < n; j++) M[i][j] -= f * M[c][j]; }
  }
  return d;
}
/** Householder QR with column pivoting. Rank uses |R_kk| > tol·|R_00|. */
export function qrp(A: Mat, tol = 1e-10) {
  const m = A.length, n = A[0].length, R = A.map((r) => r.slice()), piv = Array.from({ length: n }, (_, i) => i);
  const vs: Vec[] = []; const kmax = Math.min(m, n); let rank = 0, r00 = 0;
  for (let k = 0; k < kmax; k++) {
    let best = k, bn = -1;
    for (let j = k; j < n; j++) { let s = 0; for (let i = k; i < m; i++) s += R[i][j] ** 2; if (s > bn * (1 + 1e-12)) { bn = s; best = j; } }
    if (best !== k) { for (let i = 0; i < m; i++) [R[i][k], R[i][best]] = [R[i][best], R[i][k]]; [piv[k], piv[best]] = [piv[best], piv[k]]; }
    const nk = Math.sqrt(Math.max(0, bn)); if (k === 0) r00 = nk;
    if (nk <= tol * r00 || nk === 0) break;
    rank++;
    const alpha = R[k][k] > 0 ? -nk : nk, v = new Array(m).fill(0);
    for (let i = k; i < m; i++) v[i] = R[i][k]; v[k] -= alpha;
    const vv = dot(v, v); if (vv > 0) for (let j = k; j < n; j++) { let s = 0; for (let i = k; i < m; i++) s += v[i] * R[i][j]; s = (2 * s) / vv; for (let i = k; i < m; i++) R[i][j] -= s * v[i]; }
    for (let i = k + 1; i < m; i++) R[i][k] = 0;
    vs.push(v);
  }
  const applyQt = (b: Vec) => { const y = b.slice(); for (const v of vs) { const vv = dot(v, v); if (vv === 0) continue; const s = (2 * dot(v, y)) / vv; for (let i = 0; i < m; i++) y[i] -= s * v[i]; } return y; };
  return { R, piv, rank, applyQt, m, n };
}
/** Columns are scaled to unit length first, so the rank decision does not depend on units (a year next to an
 *  intercept, or GNP next to a price index). Without this, valid columns can look negligible.
 *  Least squares. Aliased columns (rank deficiency) get coefficient null, as R's lm does with NA. */
export function lstsq(A: Mat, b: Vec, tol = 1e-10) {
  const sc = A[0].map((_, j) => { const v = norm(A.map((q) => q[j])); return v > 1e-150 && Number.isFinite(v) ? v : 1; }), f = qrp(A.map((q) => q.map((v, j) => v / sc[j])), tol), y = f.applyQt(b), r = f.rank, z = new Array(r).fill(0);
  for (let i = r - 1; i >= 0; i--) { let s = y[i]; for (let j = i + 1; j < r; j++) s -= f.R[i][j] * z[j]; z[i] = s / f.R[i][i]; }
  const x: (number | null)[] = new Array(f.n).fill(null); for (let i = 0; i < r; i++) x[f.piv[i]] = z[i] / sc[f.piv[i]];
  // (R'R)^-1 for the estimated columns, from R^-1 by back substitution
  const Ri = zeros(r, r);
  for (let c = 0; c < r; c++) for (let i = c; i >= 0; i--) { let s = i === c ? 1 : 0; for (let j = i + 1; j <= c; j++) s -= f.R[i][j] * Ri[j][c]; Ri[i][c] = s / f.R[i][i]; }
  const cov: Mat = Array.from({ length: f.n }, () => new Array(f.n).fill(NaN));
  for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) { let s = 0; for (let k = Math.max(i, j); k < r; k++) s += Ri[i][k] * Ri[j][k]; cov[f.piv[i]][f.piv[j]] = s / (sc[f.piv[i]] * sc[f.piv[j]]); }
  return { x, rank: r, xtxInv: cov, aliased: f.piv.slice(r).sort((a, b) => a - b) };
}
export function solve(A: Mat, b: Vec): Vec | null {
  const s = lstsq(A, b, 1e-13); return s.rank < A.length ? null : (s.x as number[]);
}
/** Eigen-decomposition of a symmetric matrix by cyclic Jacobi rotations, largest first. */
export function eigSym(S: Mat): { values: Vec; vectors: Mat } {
  const n = S.length, A = S.map((r) => r.slice()), V = eye(n);
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { tot += A[i][j] ** 2; if (i !== j) off += A[i][j] ** 2; }
    if (off <= 1e-30 * tot || off === 0) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      if (A[p][q] === 0) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
  }
  const idx = A.map((_, i) => i).sort((i, j) => A[j][j] - A[i][i]);
  return { values: idx.map((i) => A[i][i]), vectors: V.map((r) => idx.map((i) => r[i])) };
}
/** Eigenvalues of a real 2×2 matrix, which may be complex. */
export function eig2(A: Mat): { real: boolean; values: [number, number]; imag: number; vectors: Vec[]; defective: boolean } {
  const [[a, b], [c, d]] = A, h = (a - d) / 2, m = (a + d) / 2, disc = h * h + b * c, sc = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d), 1e-300);
  if (disc < -1e-14 * sc * sc) return { real: false, values: [m, m], imag: Math.sqrt(-disc), vectors: [], defective: false };
  const s = Math.sqrt(Math.max(0, disc)), l1 = m + s, l2 = m - s;
  const vec = (l: number): Vec => { const r1 = [b, l - a], r2 = [l - d, c], v = norm(r1) >= norm(r2) ? r1 : r2, nn = norm(v); return nn <= 1e-12 * sc ? [1, 0] : [v[0] / nn, v[1] / nn]; };
  if (s <= 1e-7 * sc) { const scalar = Math.abs(b) <= 1e-12 * sc && Math.abs(c) <= 1e-12 * sc; return { real: true, values: [l1, l2], imag: 0, vectors: scalar ? [[1, 0], [0, 1]] : [vec(m)], defective: !scalar }; }
  return { real: true, values: [l1, l2], imag: 0, vectors: [vec(l1), vec(l2)], defective: false };
}
/** Singular value decomposition by one-sided Jacobi. A = U diag(s) V'. */
export function svd(A: Mat): { U: Mat; s: Vec; V: Mat } {
  const m = A.length, n = A[0].length;
  if (m < n) { const t = svd(transpose(A)); return { U: t.V, s: t.s, V: t.U }; }
  const big = Math.max(...A.flat().map(Math.abs)), k0 = big > 0 && Number.isFinite(big) ? big : 1; // scale so that squares cannot underflow or overflow
  const U = A.map((r) => r.map((v) => v / k0)), V = eye(n);
  for (let sweep = 0; sweep < 100; sweep++) {
    let rot = false;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      let al = 0, be = 0, ga = 0; for (let i = 0; i < m; i++) { al += U[i][p] ** 2; be += U[i][q] ** 2; ga += U[i][p] * U[i][q]; }
      if (Math.abs(ga) <= 1e-16 * Math.sqrt(al * be) || ga === 0) continue; rot = true;
      const z = (be - al) / (2 * ga), t = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let i = 0; i < m; i++) { const x = U[i][p], y = U[i][q]; U[i][p] = c * x - s * y; U[i][q] = s * x + c * y; }
      for (let i = 0; i < n; i++) { const x = V[i][p], y = V[i][q]; V[i][p] = c * x - s * y; V[i][q] = s * x + c * y; }
    }
    if (!rot) break;
  }
  const s = V.map((_, j) => norm(U.map((r) => r[j]))), idx = s.map((_, i) => i).sort((i, j) => s[j] - s[i]), smax = s[idx[0]];
  const cols: Vec[] = [];
  for (const j of idx) {
    if (s[j] > 1e-14 * smax && s[j] > 0) cols.push(U.map((r) => r[j] / s[j]));
    else { // complete the basis for a zero singular value
      for (let e = 0; e < m; e++) { let v = new Array(m).fill(0); v[e] = 1; for (let k = 0; k < 2; k++) for (const c of cols) { const d = dot(v, c); v = v.map((x, i) => x - d * c[i]); } const nn = norm(v); if (nn > 1e-6) { cols.push(v.map((x) => x / nn)); break; } }
    }
  }
  return { U: transpose(cols), s: idx.map((i) => (s[i] > 1e-14 * smax ? s[i] * k0 : 0)), V: V.map((r) => idx.map((i) => r[i])) };
}
export function pca(X: Mat, scale = false) {
  const n = X.length, p = X[0].length; if (n < 2) throw new Error('PCA needs at least two observations.');
  const mu = X[0].map((_, j) => X.reduce((s, r) => s + r[j], 0) / n), sd = X[0].map((_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / (n - 1)));
  if (scale && sd.some((s) => s === 0)) throw new Error('A constant variable cannot be scaled to unit variance.');
  const Z = X.map((r) => r.map((x, j) => (x - mu[j]) / (scale ? sd[j] : 1)));
  const C = zeros(p, p); for (const r of Z) for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) C[i][j] += (r[i] * r[j]) / (n - 1);
  const e = eigSym(C), tot = e.values.reduce((a, b) => a + b, 0);
  return { mean: mu, sd, values: e.values.map((v) => Math.max(0, v)), vectors: e.vectors, share: e.values.map((v) => (tot > 0 ? Math.max(0, v) / tot : NaN)), scores: matmul(Z, e.vectors) };
}

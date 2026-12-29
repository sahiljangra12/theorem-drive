/** Seeded pseudo-random numbers. xoshiro128** seeded through splitmix32.
 *  Statistical simulation only: never use for security. */
export class Rng {
  private s: Uint32Array;
  private spare: number | null = null;
  constructor(public readonly seed: number) {
    let a = seed >>> 0;
    const sm = () => {
      a = (a + 0x9e3779b9) >>> 0;
      let t = a ^ (a >>> 16);
      t = Math.imul(t, 0x21f0aaad);
      t ^= t >>> 15;
      t = Math.imul(t, 0x735a2d97);
      return (t ^ (t >>> 15)) >>> 0;
    };
    this.s = new Uint32Array([sm(), sm(), sm(), sm()]);
    if (this.s.every((v) => v === 0)) this.s[0] = 1;
  }
  u32(): number {
    const s = this.s;
    const r5 = Math.imul(s[1], 5);
    const result = Math.imul((r5 << 7) | (r5 >>> 25), 9) >>> 0;
    const t = s[1] << 9;
    s[2] ^= s[0]; s[3] ^= s[1]; s[1] ^= s[2]; s[0] ^= s[3];
    s[2] ^= t;
    s[3] = (s[3] << 11) | (s[3] >>> 21);
    return result;
  }
  /** Uniform on the open interval (0,1) with 53-bit resolution. */
  next(): number {
    const hi = this.u32() >>> 5, lo = this.u32() >>> 6;
    return (hi * 67108864 + lo + 0.5) / 9007199254740992;
  }
  uniform(a = 0, b = 1) { return a + (b - a) * this.next(); }
  /** Integer in [0, n), unbiased by rejection. */
  int(n: number): number {
    const lim = Math.floor(4294967296 / n) * n;
    let x = this.u32();
    while (x >= lim) x = this.u32();
    return x % n;
  }
  bernoulli(p: number) { return this.next() < p ? 1 : 0; }
  /** Marsaglia polar method. */
  normal(mu = 0, sd = 1): number {
    if (this.spare !== null) { const z = this.spare; this.spare = null; return mu + sd * z; }
    let u, v, q;
    do { u = 2 * this.next() - 1; v = 2 * this.next() - 1; q = u * u + v * v; } while (q >= 1 || q === 0);
    const m = Math.sqrt((-2 * Math.log(q)) / q);
    this.spare = v * m;
    return mu + sd * u * m;
  }
  exponential(rate = 1) { return -Math.log(this.next()) / rate; }
  /** Marsaglia and Tsang (2000), with the boost for shape < 1. */
  gamma(shape: number, scale = 1): number {
    if (shape < 1) return this.gamma(shape + 1, scale) * Math.pow(this.next(), 1 / shape);
    const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = this.normal(); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      const u = this.next();
      if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v * scale;
    }
  }
  beta(a: number, b: number) { const x = this.gamma(a), y = this.gamma(b); return x / (x + y); }
  t(df: number) { return this.normal() / Math.sqrt(this.gamma(df / 2, 2) / df); }
  shuffle<T>(arr: T[]): T[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
}

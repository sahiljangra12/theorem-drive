"""TD-2026-02. Protocol: research/protocols/TD-2026-02.md. Run: python3 scripts/simulate/td_2026_02.py"""
import json, time, platform, pathlib, sys
import numpy as np
REPS = int(sys.argv[1]) if len(sys.argv) > 1 else 20_000; SEED = 2026122902; ROOT = pathlib.Path(__file__).parents[2]; beta, b, c = .5, .7, .7
A, D, N = [0, .5, 1, 2], [0, .1, .2, .4, .8], [50, 200, 1000]
def cell(rng, a, d, n):
    e1, e2 = np.empty(REPS), np.empty(REPS); k = 0
    while k < REPS:
        m = min(REPS-k, 2_000_000//n); z, u, e, v = rng.normal(size=(4, m, n)); x = a*z+b*u+e; y = beta*x+d*z+c*u+v
        z, x, y = (q-q.mean(1, keepdims=True) for q in (z, x, y)); xx, zz, xz, xy, zy = ((p*q).sum(1) for p, q in ((x,x),(z,z),(x,z),(x,y),(z,y)))
        e1[k:k+m] = xy/xx; e2[k:k+m] = (xy*zz-zy*xz)/(xx*zz-xz**2); k += m
    out = {}
    for nm, q in (("without", e1), ("with", e2)): out[nm] = dict(bias=float(q.mean()-beta), se=float(q.std(ddof=1)/np.sqrt(REPS)), sd=float(q.std(ddof=1)), rmse=float(np.sqrt(((q-beta)**2).mean())))
    return out
t0 = time.time(); plan = [(a, d, n) for a in A for d in D for n in N]; rows = []
for (a, d, n), ss in zip(plan, np.random.SeedSequence(SEED).spawn(len(plan))):
    r = cell(np.random.default_rng(ss), a, d, n); f = {"without": (b*c+a*d)/(a*a+b*b+1), "with": b*c/(b*b+1)}
    rows.append(dict(a=a, d=d, n=n, crossover=a*b*c/(b*b+1), theory=f, **r))
big = [r for r in rows if r["n"] == 1000]; fails = [dict(a=r["a"], d=r["d"], est=m) for r in big for m in ("without","with") if abs(r[m]["bias"]-r["theory"][m]) > 4*r[m]["se"]+.002]
worse = [(r["a"], r["d"], r["n"]) for r in rows if abs(r["with"]["bias"]) > abs(r["without"]["bias"])]; dis = [(r["a"], r["d"], r["n"]) for r in rows if (abs(r["with"]["bias"]) > abs(r["without"]["bias"])) != (r["with"]["rmse"] > r["without"]["rmse"])]
res = dict(id="TD-2026-02", seed=SEED, reps=REPS, seconds=round(time.time()-t0, 1), env=dict(python=platform.python_version(), numpy=np.__version__), cells=len(rows), checkedAt1000=2*len(big), formulaFailures=fails, maxGap1000=max(abs(r[m]["bias"]-r["theory"][m]) for r in big for m in ("without","with")), biasWorseCells=len(worse), rmseDisagreesWithBias=dis, rows=rows)
if REPS == 20_000: (ROOT/"research/results/TD-2026-02.json").write_text(json.dumps(res, indent=1))
print(json.dumps({k: v for k, v in res.items() if k != "rows"}, indent=1))
for r in big: print(r["a"], r["d"], round(r["without"]["bias"],4), round(r["theory"]["without"],4), round(r["with"]["bias"],4), round(r["theory"]["with"],4), round(r["without"]["rmse"],4), round(r["with"]["rmse"],4))

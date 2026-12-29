"""TD-2026-01. Protocol: research/protocols/TD-2026-01.md. Run: python3 scripts/simulate/td_2026_01.py"""
import json, time, platform, pathlib, sys
import numpy as np, scipy, scipy.stats as st
REPS = int(sys.argv[1]) if len(sys.argv) > 1 else 40_000; SEED = 2026122901; ROOT = pathlib.Path(__file__).parents[2]
SIZES = [(10,10),(30,10),(10,30),(60,20),(20,60),(50,50)]; RATIOS = [1,1.5,2,3]
def draw(rng, law, shape, sd):
    if law == "normal": return rng.normal(0, sd, shape)
    s = .5; x = np.exp(rng.normal(0, s, shape)); return sd*(x-np.exp(s*s/2))/np.sqrt((np.exp(s*s)-1)*np.exp(s*s))
def cell(rng, law, n1, n2, r, delta):
    x = draw(rng, law, (REPS, n1), 1)+delta; y = draw(rng, law, (REPS, n2), r)
    v1, v2 = x.var(1, ddof=1), y.var(1, ddof=1); d = x.mean(1)-y.mean(1)
    sp = ((n1-1)*v1+(n2-1)*v2)/(n1+n2-2); pp = 2*st.t.sf(np.abs(d)/np.sqrt(sp*(1/n1+1/n2)), n1+n2-2)
    a, b = v1/n1, v2/n2; pw = 2*st.t.sf(np.abs(d)/np.sqrt(a+b), (a+b)**2/(a*a/(n1-1)+b*b/(n2-1)))
    zx = np.abs(x-np.median(x, 1, keepdims=True)); zy = np.abs(y-np.median(y, 1, keepdims=True)); mx, my = zx.mean(1), zy.mean(1); g = (n1*mx+n2*my)/(n1+n2)
    F = (n1*(mx-g)**2+n2*(my-g)**2)/((zx.var(1)*n1+zy.var(1)*n2)/(n1+n2-2)); gate = st.f.sf(F, 1, n1+n2-2) < .05
    return dict(pooled=float((pp < .05).mean()), welch=float((pw < .05).mean()), twostep=float((np.where(gate, pw, pp) < .05).mean()), gate=float(gate.mean()))
t0 = time.time(); plan = [(l, n, r, k) for l in ("normal","lognormal") for n in SIZES for r in RATIOS for k in ("null",)]+[("normal", n, r, "power") for n in SIZES for r in RATIOS]
kids = np.random.SeedSequence(SEED).spawn(len(plan)); rows = []
for (law, (n1, n2), r, kind), ss in zip(plan, kids):
    delta = 2.8*np.sqrt(1/n1+r*r/n2) if kind == "power" else 0
    rows.append(dict(law=law, n1=n1, n2=n2, ratio=r, kind=kind, delta=float(delta), **cell(np.random.default_rng(ss), law, n1, n2, r, delta)))
nn = [c for c in rows if c["law"] == "normal" and c["kind"] == "null"]; hold = {m: sum(.04 <= c[m] <= .06 for c in nn) for m in ("pooled","welch","twostep")}
rng_ = {m: [min(c[m] for c in nn), max(c[m] for c in nn)] for m in hold}
ln = [c for c in rows if c["law"] == "lognormal"]; rngL = {m: [min(c[m] for c in ln), max(c[m] for c in ln)] for m in hold}
res = dict(id="TD-2026-01", seed=SEED, reps=REPS, seconds=round(time.time()-t0, 1), env=dict(python=platform.python_version(), numpy=np.__version__, scipy=scipy.__version__), nullCells=len(nn), cellsHeld=hold, range=rng_, rangeLognormal=rngL, rows=rows)
if REPS == 40_000: (ROOT/"research/results/TD-2026-01.json").write_text(json.dumps(res, indent=1))
print(json.dumps({k: v for k, v in res.items() if k != "rows"}, indent=1))
for c in nn: print(c["n1"], c["n2"], c["ratio"], c["pooled"], c["welch"], c["twostep"], c["gate"])

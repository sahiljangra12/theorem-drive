"""TD-2026-03. Protocol: research/protocols/TD-2026-03.md. Run: python3 scripts/simulate/td_2026_03.py"""
import json, platform, pathlib
from fractions import Fraction as Q
import numpy as np, scipy, scipy.linalg as sl
ROOT = pathlib.Path(__file__).parents[2]; xi = list(range(21)); x = np.array(xi, float)
def exact(p, y):
    n = p+1; M = [[Q(sum(v**(i+j) for v in xi)) for j in range(n)]+[sum(Q(v)**i*Q(t) for v, t in zip(xi, y))] for i in range(n)]
    for c in range(n):
        k = next(r for r in range(c, n) if M[r][c] != 0); M[c], M[k] = M[k], M[c]; M[c] = [v/M[c][c] for v in M[c]]
        for r in range(n):
            if r != c and M[r][c] != 0: f = M[r][c]; M[r] = [u-f*v for u, v in zip(M[r], M[c])]
    return [r[-1] for r in M]
def lre(est, ex):
    if est is None: return None
    v = []
    for e, t in zip(est, ex):
        if not np.isfinite(e): return 0.0
        r = abs((Q(float(e))-t)/t); v.append(15.95 if r == 0 else min(15.95, max(0., -float(np.log10(float(r))))))
    return round(min(v), 2)
rows = []
for p in range(1, 13):
    y = np.array([float(sum(v**k for k in range(p+1))) for v in xi]); ex = exact(p, y); fx = [sum(c*v**k for k, c in enumerate(ex)) for v in xi]; X = np.vander(x, p+1, increasing=True); G, g = X.T@X, X.T@y; B = {}
    try: B["inverse"] = np.linalg.inv(G)@g
    except np.linalg.LinAlgError: B["inverse"] = None
    try: B["cholesky"] = sl.cho_solve(sl.cho_factor(G), g)
    except np.linalg.LinAlgError: B["cholesky"] = None
    q, r = np.linalg.qr(X); B["qr"] = sl.solve_triangular(r, q.T@y); B["svd"] = np.linalg.lstsq(X, y, rcond=np.finfo(float).eps)[0]
    fit = {k: (None if v is None else X@v) for k, v in B.items()}; Lg = np.polynomial.legendre.legvander((x-10)/10, p); ql, rl = np.linalg.qr(Lg); fit["legendre"] = Lg@sl.solve_triangular(rl, ql.T@y)
    m = max(abs(float(v)) for v in fx); expl = {k: (None if v is None else float(max(abs(Q(float(e))-t) for e, t in zip(v, fx)))/m) for k, v in fit.items()}  # exploratory, added after the confirmatory run
    rows.append(dict(exploratoryFitErrorOverMax=expl, degree=p, cond=float(np.linalg.cond(X)), condLegendre=float(np.linalg.cond(Lg)), coef={k: lre(v, ex) for k, v in B.items()}, fit={k: lre(v, fx) for k, v in fit.items()}))
first = {k: next((r["degree"] for r in rows if r["coef"][k] is None or r["coef"][k] < 3), None) for k in ("inverse","cholesky","qr","svd")}
res = dict(id="TD-2026-03", env=dict(python=platform.python_version(), numpy=np.__version__, scipy=scipy.__version__, machine=platform.machine()), firstUnusableDegree=first, rows=rows)
(ROOT/"research/results/TD-2026-03.json").write_text(json.dumps(res, indent=1)); print(first)
for r in rows: print(r["degree"], f"{r['cond']:.1e} {r['condLegendre']:.1f}", r["coef"], r["fit"])

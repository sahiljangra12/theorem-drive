"""Compare two result files number by number, ignoring timings, versions and file sizes. Usage: compare_results.py old new"""
import json, math, sys
a, b = (json.load(open(p)) for p in sys.argv[1:3]); SKIP = {"seconds", "env", "versions", "rVersion", "bytes", "rCheck"}; n, bad = 0, []
def w(x, y, p):
    global n
    if isinstance(x, dict): [w(v, y[k], f"{p}/{k}") for k, v in x.items() if k not in SKIP]
    elif isinstance(x, list): assert len(x) == len(y), p; [w(i, j, f"{p}/{k}") for k, (i, j) in enumerate(zip(x, y))]
    elif isinstance(x, (int, float)) and not isinstance(x, bool):
        n += 1
        if not math.isclose(x, y, rel_tol=1e-6, abs_tol=2e-6): bad.append((p, x, y))
    elif x != y: bad.append((p, x, y))
w(a, b, ""); print(f"{sys.argv[2]}: {n} values, {len(bad)} differ"); [print(*q) for q in bad[:15]]; sys.exit(1 if bad else 0)

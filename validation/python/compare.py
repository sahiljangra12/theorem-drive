"""Recompute reference fixtures and compare them with the committed ones. Usage: compare.py <old.json> <new.json>"""
import json, math, sys
a, b = (json.load(open(p)) for p in sys.argv[1:3]); bad = []; n = 0
def walk(x, y, path):
    global n
    if path.startswith("/meta"): return
    if isinstance(x, dict): [walk(x[k], y.get(k) if isinstance(y, dict) else None, f"{path}/{k}") for k in x]
    elif isinstance(x, list): 
        if not isinstance(y, list) or len(x) != len(y): bad.append((path, "shape")); return
        [walk(i, j, f"{path}/{k}") for k, (i, j) in enumerate(zip(x, y))]
    elif isinstance(x, (int, float)) and not isinstance(x, bool):
        n += 1
        if not isinstance(y, (int, float)) or not math.isclose(x, y, rel_tol=1e-8, abs_tol=1e-12): bad.append((path, x, y))
    elif x != y: bad.append((path, x, y))
walk(a, b, ""); print(f"{n} reference values compared, {len(bad)} differ"); [print(*q) for q in bad[:20]]; sys.exit(1 if bad else 0)

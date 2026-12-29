"""Run each notebook's R script and compare it with the Python result. Usage: compare_notebooks.py [Rscript path]"""
import json, pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).parents[2]; NB = ROOT/"public/notebooks"; idx = json.loads((ROOT/"src/data/notebooks.json").read_text()); R = sys.argv[1] if len(sys.argv) > 1 else "Rscript"; ok = True
MC = {"01-sampling-means"}  # different random numbers, so agreement is judged at Monte Carlo precision
for n in idx:
    p = subprocess.run([R, f"{n['id']}.R"], cwd=NB, capture_output=True, text=True)
    if p.returncode: print("R FAILED", n["id"], p.stderr[-400:]); ok = False; n["rCheck"] = dict(status="failed"); continue
    r = json.loads(p.stdout.strip().splitlines()[-1]); worst = 0.; tol = .08 if n["id"] in MC else 2e-5
    # Python results are stored to 6 decimals, so a gap of up to 1e-6 is rounding and not disagreement
    for k, v in r.items(): worst = max(worst, max(0., abs(v-n["result"][k])-1e-6)/max(abs(n["result"][k]), 1e-3))
    good = worst < tol; ok &= good; n["rCheck"] = dict(status="agrees" if good else "differs", quantities=len(r), worstRelativeGap=float(f"{worst:.2g}"), tolerance=tol, kind="Monte Carlo" if n["id"] in MC else "numerical"); print(n["id"], n["rCheck"], "" if good else r)
v = subprocess.run([R, "-e", "cat(R.version.string)"], capture_output=True, text=True).stdout.strip()
for n in idx: n["rVersion"] = v
(ROOT/"src/data/notebooks.json").write_text(json.dumps(idx, indent=1, ensure_ascii=False)); sys.exit(0 if ok else 1)

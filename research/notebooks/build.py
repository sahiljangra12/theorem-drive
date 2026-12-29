"""Build, execute and export every notebook. Interpretation text is filled from computed values, then the
notebook is run again from top to bottom in a fresh kernel. Usage: python3 research/notebooks/build.py [--check]"""
import json, pathlib, platform, sys, subprocess, contextlib, io, os
import nbformat as nf, numpy, pandas, scipy, statsmodels, sklearn, matplotlib
from nbclient import NotebookClient
matplotlib.use("Agg"); ROOT = pathlib.Path(__file__).parents[2]; sys.path.insert(0, str(pathlib.Path(__file__).parent)); from specs import SPECS
OUT = ROOT/"public/notebooks"; DS = {d["id"]: d for d in json.loads((ROOT/"src/data/datasets.json").read_text())}; index = []; os.chdir(OUT)
VERS = f"Python {platform.python_version()}, NumPy {numpy.__version__}, pandas {pandas.__version__}, SciPy {scipy.__version__}, statsmodels {statsmodels.__version__}, scikit-learn {sklearn.__version__}, Matplotlib {matplotlib.__version__}"
for s in SPECS:
    d = DS.get(s.get("data")); env = {}
    with contextlib.redirect_stdout(io.StringIO()):
        for _, code in s["code"]: exec(code, env)
    R = env["result"]; txt = lambda t: t.format(**R)
    dic = "\n".join(f"- `{v['name']}`: {v['meaning']} ({v['missing']} missing)" for v in d["variables"]) if d else "- Data are generated inside the notebook. The generating process is stated in the code."
    head = f"# {s['title']}\n\n**Research question.** {s['question']}\n\n**Learning objective.** {s['goal']}\n\n**Required packages.** {s['pkgs']}\n\n**Dataset.** " + (f"{d['title']}. Source: {d['publisher']}, {d['url']}\n\n**License.** {d['license']}" if d else "Simulated in this notebook.\n\n**License.** CC BY 4.0") + f"\n\n**Data dictionary.**\n\n{dic}"
    nb = nf.v4.new_notebook(); nb.metadata.update(kernelspec=dict(name="python3", display_name="Python 3", language="python"), language_info=dict(name="python")); C = [nf.v4.new_markdown_cell(head)]
    for h, code in s["code"]: C += [nf.v4.new_markdown_cell(h), nf.v4.new_code_cell(code.strip())]
    C += [nf.v4.new_markdown_cell("## Interpretation\n\n"+txt(s["interpretation"])), nf.v4.new_markdown_cell("## Limitations\n\n"+"\n".join("- "+l for l in s["limits"])), nf.v4.new_markdown_cell(f"## Reproducibility\n\nTested with {VERS}. Random steps use fixed seeds. The matching R script is `{s['id']}.R`; both report the same key quantities, and `validation/r/compare_notebooks.py` checks that they agree.")]
    for i, c in enumerate(C): c["id"] = f"c{i}"
    nb.cells = C; NotebookClient(nb, timeout=300, resources={"metadata": {"path": str(OUT)}}).execute()
    for c in nb.cells: c.metadata.pop("execution", None)
    got = next(json.loads(o["text"].split("RESULT ")[1]) for c in reversed(nb.cells) if c.cell_type == "code" for o in c.outputs if o.get("name") == "stdout" and "RESULT " in o["text"])
    assert got == {k: v for k, v in R.items()}, s["id"]
    nf.write(nb, OUT/f"{s['id']}.ipynb"); src = "\n\n".join(("\n".join("# "+l for l in c.source.splitlines()) if c.cell_type == "markdown" else c.source) for c in nb.cells); (OUT/f"{s['id']}.py").write_text(src+"\n")
    (OUT/f"{s['id']}.R").write_text(s["r"].strip()+"\n")
    index.append(dict(id=s["id"], title=s["title"], question=s["question"], goal=s["goal"], topic=s["topic"], dataset=s.get("data"), packages=s["pkgs"], result=R, versions=VERS, status="executed", bytes=(OUT/f"{s['id']}.ipynb").stat().st_size)); print("ok", s["id"], R, flush=True)
(ROOT/"src/data/notebooks.json").write_text(json.dumps(index, indent=1, ensure_ascii=False))

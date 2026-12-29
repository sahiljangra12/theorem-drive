"""Run every Python snippet from the concept pages and store what it really prints."""
import contextlib, io, json, pathlib, re
R = pathlib.Path(__file__).parents[2]; import os; os.chdir(R); out = {}
for f in sorted((R/"mathematics/definitions").glob("*.md")):
    code = re.search(r"## Code\n```python\n(.*?)```", f.read_text(), re.S).group(1); b = io.StringIO()
    with contextlib.redirect_stdout(b): exec(code, {"__name__": "snippet"})
    out[f.stem] = b.getvalue().rstrip()
(R/"src/data/snippets.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); [print(k, "|", v.replace("\n", " / ")) for k, v in out.items()]

"""Look up every DOI at Crossref and keep only records whose title matches what we think we are citing.
Usage: verify_references.py [--check]. --check re-verifies without rewriting and exits 1 on a mismatch."""
import json, pathlib, sys, time, urllib.request, urllib.parse, datetime, re, html
ROOT = pathlib.Path(__file__).parents[2]; SRC = ROOT/"research/literature/dois.json"; OUT = ROOT/"research/literature/references.json"
want = json.loads(SRC.read_text()); have = {r["key"]: r for r in json.loads(OUT.read_text())["references"]} if OUT.exists() else {}
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", html.unescape(re.sub("<[^>]+>", "", s)).lower())
# Display corrections for scanning errors in the publisher's own metadata record
FIX = {'welch1947': "The generalization of ‘Student's’ problem when several different population variances are involved", 'clopper1934': 'The use of confidence or fiducial limits illustrated in the case of the binomial'}
def get(doi):
    for k in range(9):
        try:
            q = urllib.request.Request("https://api.crossref.org/works/"+urllib.parse.quote(doi, safe=""), headers={"User-Agent": "TheoremDrive-citation-check/1.0 (https://github.com/sahiljangra12/theorem-drive)"})
            return json.load(urllib.request.urlopen(q, timeout=30))["message"]
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
        except Exception: pass
        time.sleep(1.5*(k+1))
    return "unreachable"
bad, late = [], []
for key, (doi, words) in want.items():
    if key in have and "--check" not in sys.argv: continue
    m = get(doi)
    if m == "unreachable": late.append(key); print("UNREACHABLE", key, flush=True); continue
    t = " ".join(html.unescape(re.sub("<[^>]+>", "", m["title"][0])).split()).replace("p -V", "p-V") if m and m.get("title") else ""
    if not m or not all(w in norm(t) for w in words.lower().split()): bad.append(key); print("MISMATCH", key, doi, t, flush=True); continue
    if "--check" not in sys.argv:
        t = FIX.get(key, t); have[key] = dict(key=key, doi=doi, title=t, authors=[" ".join(filter(None, [a.get("given"), a.get("family")])) or a.get("name", "") for a in m.get("author", [])], container=html.unescape((m.get("container-title") or [""])[0]), year=m["issued"]["date-parts"][0][0], volume=m.get("volume"), issue=m.get("issue"), page=m.get("page"), type=m.get("type"), checked=datetime.date.today().isoformat())
        OUT.write_text(json.dumps(dict(source="Crossref REST API", references=[have[k] for k in want if k in have]), indent=1, ensure_ascii=False))
    time.sleep(.6)
print(f"{len(want)} listed, {len(have)} verified, {len(bad)} mismatched, {len(late)} unreachable"); sys.exit(1 if bad else 0)

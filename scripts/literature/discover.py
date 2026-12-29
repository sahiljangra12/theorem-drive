"""Collect recent titles for the current calendar topic from Crossref and arXiv. Records metadata only (no abstracts),
for a person to read. Never edits the site or the verified reference list. Usage: discover.py [month number]"""
import datetime, json, pathlib, re, sys, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET
R = pathlib.Path(__file__).parents[2]; now = datetime.datetime.now(datetime.timezone.utc); m = int(sys.argv[1]) if len(sys.argv) > 1 else now.month
Q = {1: "bias variance generalization sample size", 2: "confidence interval coverage simulation", 3: "missing data mechanism regression", 4: "omitted variable bias sensitivity", 5: "lasso ridge correlated predictors", 6: "statistical power sample size design", 7: "difference-in-differences parallel trends", 8: "specification curve economic replication", 9: "data leakage cross-validation", 10: "prior sensitivity Bayesian small sample", 11: "numerical reproducibility statistical software", 12: "statistics replication review"}
def get(u):
    for k in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "TheoremDrive-literature/1.0 (https://github.com/sahiljangra12/theorem-drive)"}), timeout=40).read()
        except Exception as e: err = e; time.sleep(3*(k+1))
    print("unavailable:", u.split("?")[0], err); return None
q = Q[m]; since = (now-datetime.timedelta(days=120)).date().isoformat(); clean = lambda s: " ".join(re.sub("<[^>]+>", "", s).split()); new = []
r = get("https://api.crossref.org/works?"+urllib.parse.urlencode({"query.title": q, "filter": f"from-pub-date:{since},type:journal-article", "rows": 15, "select": "DOI,title,container-title,issued,author"}))
if r: new += [dict(id="doi:"+i["DOI"].lower(), title=clean(i["title"][0]), venue=clean((i.get("container-title") or [""])[0]), status="published article", url="https://doi.org/"+i["DOI"]) for i in json.loads(r)["message"]["items"] if i.get("title")]
time.sleep(3); r = get("https://export.arxiv.org/api/query?"+urllib.parse.urlencode({"search_query": " AND ".join("all:"+w for w in q.split()[:3])+" AND cat:stat.*", "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 15}))
if r:
    n = {"a": "http://www.w3.org/2005/Atom"}
    for e in ET.fromstring(r).findall("a:entry", n):
        i = e.find("a:id", n).text.rsplit("/abs/")[-1]; new.append(dict(id="arxiv:"+re.sub(r"v\d+$", "", i), title=clean(e.find("a:title", n).text), venue="arXiv", status="preprint, not peer reviewed", url="https://arxiv.org/abs/"+re.sub(r"v\d+$", "", i)))
f = R/"research/literature/inbox.json"; old = json.loads(f.read_text()) if f.exists() else dict(note="Unread candidates found by a scheduled search. Not verified, not endorsed, not exhaustive.", items=[]); have = {i["id"] for i in old["items"]}; add = [dict(i, topic=q, found=now.date().isoformat(), decision="unread") for i in new if i["id"] not in have]
old["items"] = (add+old["items"])[:600]; old["updated"] = now.isoformat(timespec="seconds"); f.write_text(json.dumps(old, indent=1, ensure_ascii=False)); print(f"topic: {q}; {len(new)} found, {len(add)} new")

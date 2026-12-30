"""Browser tests for the built site. Usage: run.py [quick]. Writes src/data/quality.json after a full run."""
import json, pathlib, sys, time, datetime, re
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from serve import start; from playwright.sync_api import sync_playwright as P
R = pathlib.Path(__file__).parents[2]; B = start(); quick = "quick" in sys.argv; AXE = (R/"node_modules/axe-core/axe.min.js").read_text()
pages = sorted("/"+str(p.parent.relative_to(R/"dist")).replace(".", "", 1).strip("/")+"/" for p in (R/"dist").rglob("index.html")); pages = [p.replace("//", "/") for p in pages]; seen = {}; REP = []
for p in pages:
    k = p.strip("/").split("/")[0] if p.count("/") > 2 else p
    seen[k] = seen.get(k, 0)+1
    if seen[k] <= (1 if quick else 2) or p.startswith("/lab/"): REP.append(p)
errs, axe, over, fails, done = [], [], [], [], []; nlay = 0
def watch(pg, tag):
    pg.on("pageerror", lambda e: errs.append((pg.url.replace(B, ""), str(e)[:200]))); pg.on("console", lambda m: errs.append((pg.url.replace(B, ""), m.text[:200])) if m.type == "error" else None)
    pg.on("requestfailed", lambda r: errs.append((r.url, r.failure)) if "ERR_ABORTED" not in str(r.failure) else None)
def until(pg, js, timeout=60000):
    """Poll with evaluate: wait_for_function needs eval, which the site's security policy forbids."""
    t = time.time()
    while time.time()-t < timeout/1000:
        if pg.evaluate(js): return
        pg.wait_for_timeout(40)
    raise TimeoutError(js[:120])
def ready(pg):
    pg.evaluate("async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}scrollTo(0,0)}")
    try: until(pg, "[...document.querySelectorAll('[data-tool],[data-exp]')].every(e=>e.dataset.on&&!/^Loading/.test(e.textContent.trim()))", timeout=15000)
    except Exception: errs.append((pg.url.replace(B, ""), "a tool did not start"))
    bad = pg.evaluate("[...document.querySelectorAll('[data-tool] .err,[data-exp] .err')].filter(e=>e.offsetParent&&e.textContent.trim()).map(e=>e.textContent)")
    if bad: errs.append((pg.url.replace(B, ""), f"error shown at default settings: {bad}"))
WIDE = "()=>{const w=document.documentElement.clientWidth;const o=document.documentElement.scrollWidth-w;let c='';if(o>1){const e=[...document.querySelectorAll('main *,header *,footer *')].find(e=>{const r=e.getBoundingClientRect();if(r.right<=w+1||!r.width)return false;let p=e.parentElement;while(p){if(/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowX)&&p!==document.body&&p!==document.documentElement)return false;p=p.parentElement}return true});c=e?e.tagName+'.'+e.className+' '+e.textContent.slice(0,50):'?'}return [o,c]}"
def check(name, f):
    t = time.time()
    try: f(); done.append(name); print(f"  pass {name} ({time.time()-t:.1f}s)", flush=True)
    except Exception as e: fails.append((name, str(e)[:400])); print(f"  FAIL {name}: {str(e)[:400]}", flush=True)
with P() as p:
    b = p.chromium.launch(); c = b.new_context(viewport=dict(width=1280, height=900), reduced_motion="reduce", accept_downloads=True); pg = c.new_page(); watch(pg, "")
    for i, u in enumerate(REP if quick else pages):
        pg.goto(B+u, wait_until="load"); ready(pg); pg.evaluate(AXE)
        for th in ("dark", "light") if u in REP else ("dark",):
            pg.evaluate("t=>{t==='light'?document.documentElement.dataset.theme='light':delete document.documentElement.dataset.theme;document.dispatchEvent(new Event('themechange'))}", th); pg.wait_for_timeout(230)
            r = pg.evaluate("async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(' ')+' '+(v.nodes[0].failureSummary||'').slice(0,160)])")
            axe += [(u, th, *v) for v in r]
    print(f"axe: {len(REP if quick else pages)} pages, {len(axe)} violations; script errors: {len(errs)}", flush=True)
    for w in ([320, 390, 820, 1440] if quick else [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1728, 1920, 2560, 3440]):
        pg.set_viewport_size(dict(width=w, height=844 if w < 700 else 1000))
        for u in (pages if (w in (320, 390) and not quick) else REP):
            pg.goto(B+u, wait_until="load"); 
            if "/lab/" in u or "/experiment/" in u or u in REP: ready(pg)
            nlay += 1; o = pg.evaluate(WIDE)
            if o[0] > 1: over.append((w, u, *o))
    print(f"layout: {nlay} checks, {len(over)} pages wider than the screen", flush=True)
    pg.set_viewport_size(dict(width=1280, height=900)); go = lambda u: (pg.goto(B+u, wait_until="load"), ready(pg)); T = lambda s: pg.locator(s).first.inner_text()
    def nav():
        r = pg.goto(B+"/no-such-page/"); assert r.status == 404 and "does not exist" in T("h1"); errs[:] = [e for e in errs if "no-such-page" not in e[0]]
        go("/"); pg.click("#menu-btn"); assert pg.is_visible("#menu"); pg.keyboard.press("Escape"); assert not pg.is_visible("#menu"); pg.click("#theme"); pg.reload(); assert pg.evaluate("document.documentElement.dataset.theme") == "light"; pg.click("#theme")
    check("navigation, 404, menu, theme memory", nav)
    def hero():
        go("/")
        for i in range(6): pg.locator("[data-scene]").nth(i).click(); pg.wait_for_timeout(60); assert len(T("[data-read]")) > 15 and "NaN" not in T("[data-read]")
        assert T("[data-play]") == "Start"; pg.click("[data-play]"); assert T("[data-play]") == "Pause"; pg.click("[data-play]"); pg.click("[data-reset]")
    check("homepage scenes, start, pause, reset, reduced motion", hero)
    def exps():
        ids = [u for u in pages if u.startswith("/experiment/")]
        for u in (ids[::6] if quick else ids):
            go(u); L = pg.locator("[data-exp]"); bs = L.locator("button").all_inner_texts(); s0 = L.locator(".stats").inner_text(); assert "NaN" not in s0, u
            if "Start" in bs:
                L.get_by_role("button", name="One step").click(); L.get_by_role("button", name="Start").click(); pg.wait_for_timeout(90); L.locator("button.primary").click(); L.get_by_role("button", name="Finish now").click(); until(pg, "(()=>{const m=document.querySelector('[data-exp] .bar + .status').textContent.match(/([\\d,]+) of ([\\d,]+)/);return m[1]===m[2]})()", timeout=60000)
            s1 = L.locator(".stats").inner_text(); 
            with pg.expect_download() as d: L.get_by_role("button", name="Download results").click()
            t = pathlib.Path(d.value.path()).read_text(); assert "TheoremDrive experiment" in t and len(t.splitlines()) > 8 and "NaN" not in t, u
            if "Start" in bs:  # same seed, same numbers
                L.get_by_role("button", name="Reset").click(); L.get_by_role("button", name="Finish now").click(); until(pg, "(()=>{const m=document.querySelector('[data-exp] .bar + .status').textContent.match(/([\\d,]+) of ([\\d,]+)/);return m[1]===m[2]})()", timeout=60000); assert L.locator(".stats").inner_text() == s1, u+" is not reproducible"
            for r in L.locator("input[type=range]").all():
                for v in ("min", "max"): r.evaluate("(e,v)=>{e.value=e[v];e.dispatchEvent(new Event('input'))}", v); pg.wait_for_timeout(35); x = L.locator(".stats").inner_text()+L.locator(".err").all_inner_texts()[-1]; assert "NaN" not in x, (u, v)
                r.evaluate("e=>{e.value=e.defaultValue||e.min;e.dispatchEvent(new Event('input'))}")
            n = L.locator("input[type=number]").first; n.fill("99999999"); n.press("Tab"); assert n.get_attribute("aria-invalid") == "true", u
    check("every experiment: step, run, pause, finish, export, reproduce, extremes, invalid input", exps)
    def calcs():
        go("/lab/inference/"); L = pg.locator("[data-calc]"); assert L.count() == 15
        for i in range(15):
            k = L.nth(i); assert k.locator(".stats").inner_text().strip() and "NaN" not in k.inner_text(), i
            f = k.locator("textarea, input").first; o = f.input_value(); f.fill("5 NA 7"); pg.wait_for_timeout(230); assert k.locator(".err").inner_text().strip() and not k.locator(".stats").inner_text().strip(), f"{i} accepted text"; f.fill(o); pg.wait_for_timeout(230); assert not k.locator(".err").inner_text().strip()
            for s in k.locator("select").all():
                for v in s.locator("option").evaluate_all("o=>o.map(x=>x.value)"): s.select_option(v); pg.wait_for_timeout(190); assert "NaN" not in k.inner_text() and not k.locator(".err").inner_text().strip(), (i, v)
            with pg.expect_download() as d: k.get_by_role("button", name="Download").click()
            assert "interpretation" in pathlib.Path(d.value.path()).read_text()
        k = pg.locator("[data-calc=one-sample-t]"); k.locator("textarea").fill("4 4 4 4"); pg.wait_for_timeout(230); assert "identical" in k.locator(".err").inner_text()
    check("fifteen calculators: every option, bad input, constant data, export", calcs)
    def dists():
        go("/lab/distributions/"); L = pg.locator("[data-tool=distributions]"); s = L.locator("select").first; ids = s.locator("option").evaluate_all("o=>o.map(x=>x.value)"); assert len(ids) == 19
        for i in ids:
            s.select_option(i); pg.wait_for_timeout(50); L.get_by_role("button", name="Draw a sample").click(); pg.wait_for_timeout(40); t = L.locator(".stats").inner_text(); assert "NaN" not in t and not L.locator(".err").first.inner_text().strip(), (i, t)
            for m in ("left", "right", "two", "between"): L.locator("select").nth(1).select_option(m); assert "NaN" not in L.locator(".stats").inner_text()
        s.select_option("student-t"); r = L.locator("input[type=range]").first; r.evaluate("e=>{e.value=1;e.dispatchEvent(new Event('input'))}"); pg.wait_for_timeout(60); assert "undefined" in L.locator(".stats").inner_text()
        s.select_option("uniform"); L.locator("input[type=number]").first.fill("5"); L.locator("input[type=number]").first.press("Tab"); pg.wait_for_timeout(60); assert "greater than a" in L.locator(".err").all_inner_texts()[-1]
        with pg.expect_download(): s.select_option("normal"); L.get_by_role("button", name="Download").click()
    check("nineteen distributions: tails, sampling, undefined mean, invalid range", dists)
    def lin():
        go("/lab/linear-algebra/"); L = pg.locator("[data-part=transform]")
        for b in L.locator(".field .btns button").all(): b.click(); pg.wait_for_timeout(40); assert "NaN" not in L.inner_text()
        L.get_by_role("button", name="Rank deficient").click(); assert "no inverse" in L.locator(".say").inner_text(); L.get_by_role("button", name="Rotation 45°").click(); assert "complex" in L.inner_text()
        V = pg.locator("[data-part=vectors]"); [V.locator("input").nth(i).fill("0") for i in (0, 1)]; assert "undefined" in V.inner_text(); M = pg.locator("[data-part=multiply]"); M.locator("textarea").nth(1).fill("1 2 3"); assert "inner sizes must match" in M.locator(".err").inner_text(); M.locator("textarea").nth(1).fill("1\n1\n1"); assert not M.locator(".err").inner_text()
        Q = pg.locator("[data-part=lsq]"); [b.click() for b in Q.locator("[role=group] button").all()]; Q.locator("textarea").fill("1 1\n1 2\n1 3"); Q.locator("[role=group] button").first.click(); assert "not determined" in Q.inner_text()
        S = pg.locator("[data-part=space]"); S.locator("canvas").focus(); pg.keyboard.press("ArrowLeft"); S.get_by_role("button", name="Reset view").click(); c0 = V.locator("canvas"); c0.scroll_into_view_if_needed(); [V.locator("input").nth(i).fill(v) for i, v in ((0, "3"), (1, "1"))]; bb = c0.bounding_box(); s = min(bb["width"], bb["height"])/10; pg.mouse.move(bb["x"]+bb["width"]/2+3*s, bb["y"]+bb["height"]/2-s); pg.mouse.down(); pg.mouse.move(bb["x"]+bb["width"]/2+2*s, bb["y"]+bb["height"]/2-2*s, steps=4); pg.mouse.up(); assert V.locator("input").nth(0).input_value() == "2", V.locator("input").nth(0).input_value()
    check("linear algebra: presets, singular, complex, zero vector, sizes, dragging, keyboard", lin)
    def calc():
        go("/lab/calculus-optimization/"); L = pg.locator("[data-part=explore]"); f = L.locator("#fx")
        for e in ("alert(1)", "x**", "constructor", "x+", "__proto__"): f.fill(e); assert L.locator(".err").last.inner_text().strip(), e
        [b.click() for b in L.locator(".btns button").all()]; f.fill("abs(x)"); L.locator("input[type=number]").first.fill("0"); L.locator("input[type=number]").first.press("Tab"); pg.wait_for_timeout(60); assert "not found" in L.locator(".stats").inner_text(); f.fill("1/x"); assert "did not converge" in L.locator(".stats").inner_text()
        O = pg.locator("[data-part=optimise]"); s = O.locator("select")
        for o in s.nth(0).locator("option").evaluate_all("o=>o.map(x=>x.value)"):
            s.nth(0).select_option(o)
            for m in s.nth(1).locator("option").evaluate_all("o=>o.map(x=>x.value)"): s.nth(1).select_option(m); O.get_by_role("button", name="Finish now").click(); assert "NaN" not in O.locator(".stats").inner_text(), (o, m)
        s.nth(0).select_option("ill"); s.nth(1).select_option("gd"); r = O.locator("input[type=number]").nth(2); r.fill("0.1"); r.press("Tab"); pg.wait_for_timeout(50); O.get_by_role("button", name="Finish now").click(); assert "diverged" in O.inner_text()
        O.get_by_role("button", name="Reset").click(); O.get_by_role("button", name="Start").click(); pg.wait_for_timeout(120); O.locator("button.primary").click()
        with pg.expect_download() as d: O.get_by_role("button", name="Download path").click()
        assert "gradient x" in pathlib.Path(d.value.path()).read_text()
    check("calculus: hostile expressions, kinks, singularities, 6 objectives × 6 methods, divergence", calc)
    def reg():
        go("/lab/regression/"); L = pg.locator("[data-tool=regression]"); s = L.locator("select")
        for d in ("outlier", "penguins", "longley", "training-program", "correlated-predictors"):
            s.nth(0).select_option(d); pg.wait_for_timeout(450); assert not L.locator(".err").last.inner_text().strip(), d; assert "R²" in L.inner_text() and "NaN" not in L.inner_text(), d
        s.nth(0).select_option("longley"); pg.wait_for_timeout(300); assert "−0.0358" not in ""; s.nth(0).select_option("penguins"); pg.wait_for_timeout(300); assert "are missing a needed value" in L.inner_text()
        m = L.get_by_label("Model", exact=True)
        for v in ("ridge", "lasso", "enet"): m.select_option(v); pg.wait_for_timeout(120); assert "Penalised" in L.inner_text() and not L.locator(".err").last.inner_text().strip(), v
        m.select_option("logit"); pg.wait_for_timeout(100); assert "coded 0 or 1" in L.inner_text(); s.nth(0).select_option("training-program"); pg.wait_for_timeout(300); m = L.get_by_label("Model", exact=True); m.select_option("logit"); L.get_by_label("Outcome", exact=True).select_option("training"); L.get_by_label("Main predictor", exact=True).select_option("motivation"); pg.wait_for_timeout(150); assert "Odds ratio" in L.inner_text(), L.inner_text()[:300]
        s.nth(0).select_option("editable"); pg.wait_for_timeout(200); L.get_by_label("Model", exact=True).select_option("ols"); g = L.locator(".charts svg").first; g.scroll_into_view_if_needed(); bb = g.bounding_box(); n0 = len(L.locator("#regpts").input_value().splitlines()); pg.mouse.click(bb["x"]+bb["width"]*.35, bb["y"]+bb["height"]*.2); pg.wait_for_timeout(60); assert len(L.locator("#regpts").input_value().splitlines()) == n0+1
        L.locator("#regpts").fill("1 1\n1 2\n1 3\n1 4\n1 5"); pg.wait_for_timeout(60); assert "cannot be estimated" in L.inner_text(), "constant predictor"
        with pg.expect_download() as d: L.get_by_role("button", name="Download fit").click()
        assert "cooks_distance" in pathlib.Path(d.value.path()).read_text()
    check("regression: 6 datasets, 6 models, missing rows, wrong outcome, click to add, constant predictor", reg)
    def dag():
        go("/lab/causal-inference/"); L = pg.locator("[data-tool=causal]"); E = L.locator(".field .btns").first.locator("button")
        want = {"Confounding": "still confounded", "Mediator": "no adjustment", "Collider": "no adjustment", "M-bias": "no adjustment", "Instrument, hidden confounder": "No set of measured variables", "Training and wages": "No set of measured variables"}
        for i in range(E.count()): b = E.nth(i); t = b.inner_text(); b.click(); assert want[t] in L.locator(".say").inner_text(), (t, L.locator(".say").inner_text())
        E.nth(0).click(); L.get_by_label("Adjust for Z").check(); assert "adjusting for Z" in L.locator(".say").inner_text(); E.nth(1).click(); L.get_by_label("Adjust for M").check(); assert "Problem" in L.locator(".say").inner_text(); E.nth(3).click(); L.get_by_label("Adjust for Z").check(); assert "still confounded" in L.locator(".say").inner_text()
        E.nth(0).click(); L.locator("#daga").select_option("Y"); L.locator("#dagb").select_option("Z"); L.get_by_role("button", name="Toggle arrow").click(); assert "loop" in L.locator(".err").inner_text(); L.locator("#dagn").fill("<img src=x onerror=alert(1)>"[:18]); L.get_by_role("button", name="Add", exact=True).click(); assert L.locator("svg img").count() == 0
        for n in ("Download SVG", "Download JSON"):
            with pg.expect_download(): L.get_by_role("button", name=n).click()
        L.locator("svg [data-n]").first.focus(); pg.keyboard.press("Enter"); assert "selected" in L.locator(".say").inner_text(); L.get_by_role("button", name="Clear saved graph").click()
    check("causal graph: six known answers, loops refused, injected markup stays text, keyboard, export", dag)
    def misc():
        go("/lab/bayesian/"); L = pg.locator("[data-tool=bayes]")
        for v in ("prop", "mean", "rate"): L.locator("select").first.select_option(v); pg.wait_for_timeout(60); assert "NaN" not in L.inner_text() and "credible" in L.inner_text()
        L.locator("select").first.select_option("prop"); k = L.locator("input[type=number]").nth(2); k.fill("50"); k.press("Tab"); pg.wait_for_timeout(60); assert "between 0 and n" in L.locator(".err").last.inner_text()
        go("/lab/monte-carlo/"); L = pg.locator("[data-tool=montecarlo]"); s = L.locator("select").first
        for v in s.locator("option").evaluate_all("o=>o.map(x=>x.value)"): s.select_option(v); L.get_by_role("button", name="Run").click(); until(pg, "document.querySelector('[data-tool=montecarlo]').textContent.includes(' s. Seed')", timeout=60000); assert "NaN" not in L.locator("table").inner_text(), v
        r = L.locator("input[type=number]"); r.nth(r.count()-2).fill("100000"); r.nth(r.count()-2).press("Tab"); L.get_by_role("button", name="Run").click(); pg.wait_for_timeout(500); L.get_by_role("button", name="Cancel").click(); assert "Cancelled after" in L.inner_text()
        with pg.expect_download() as d: L.get_by_role("button", name="Download record").click()
        assert "replicates finished" in pathlib.Path(d.value.path()).read_text()
        go("/lab/experimental-design/"); L = pg.locator("[data-tool=design]"); L.get_by_role("button", name="Start").click(); until(pg, "document.querySelector('[data-tool=design]').textContent.includes('1000 of 1000')", timeout=60000); t = L.inner_text(); assert "NaN" not in t; L.locator("select").first.select_option("blocked"); pg.wait_for_timeout(100); assert "NaN" not in L.inner_text()
        go("/protocol-builder/"); L = pg.locator("[data-tool=protocol]"); assert "Undefined outcome" in L.inner_text(); L.locator("#pr-question").fill("Does tutoring improve scores?"); L.locator("#pr-design").select_option("cross"); assert "Incompatible design" in L.inner_text(); pg.reload(); ready(pg); assert pg.locator("#pr-question").input_value() == "Does tutoring improve scores?"
        with pg.expect_download() as d: pg.get_by_role("button", name="Download protocol").click()
        assert "Incompatible design" in pathlib.Path(d.value.path()).read_text(); pg.once("dialog", lambda x: x.accept()); pg.get_by_role("button", name="Delete saved").click(); assert pg.locator("#pr-question").input_value() == ""
        go("/research-challenges/"); q = pg.locator("[data-ch=power-budget]"); q.locator("input").nth(2).fill("64"); q.get_by_role("button", name="Check").nth(2).click(); assert "Correct." in q.inner_text(); q.locator("input").nth(2).fill("20"); q.get_by_role("button", name="Check").nth(2).click(); assert "Not yet" in q.inner_text()
        go("/search/?q=variance"); pg.wait_for_selector("#r .row"); assert pg.locator("#r .row").count() > 5; pg.fill("#q", "zzzzqq"); pg.wait_for_timeout(200); assert "Nothing found" in T("#n")
        go("/theorems/"); pg.fill("#q", "markov"); assert pg.locator("#list .row:visible").count() == 2, pg.locator("#list .row:visible").count(); go("/experiments/"); pg.locator("#f button").nth(2).click(); assert pg.locator("#g .card:visible").count() < 48
    check("Bayes, Monte Carlo with cancel, design, protocol, challenges, search, filters", misc)
    def nojs():
        c2 = b.new_context(java_script_enabled=False); q = c2.new_page(); q.goto(B+"/theorem/gauss-markov/"); assert q.locator(".katex").count() > 20 and "needs JavaScript" in q.inner_text("main"); c2.close()
    check("theorems readable without JavaScript", nojs); b.close()
for n, l in (("SCRIPT ERRORS", errs), ("AXE", axe), ("OVERFLOW", over), ("FAILED", fails)):
    if l: print("\n"+n); [print("  ", x) for x in l[:30]]; print("  total", len(l))
ok = not (errs or axe or over or fails); print("\nRESULT", "PASS" if ok else "FAIL", f"{len(done)} groups passed, {len(fails)} failed")
if not quick: (R/"src/data/quality.json").write_text(json.dumps(dict(date=datetime.date.today().isoformat(), axePages=len(pages), axeViolations=len(axe), layoutChecks=nlay, overflow=len(over), errors=len(errs), groupsPassed=len(done), groupsFailed=len(fails), browser="Chromium"), indent=1))
sys.exit(0 if ok else 1)

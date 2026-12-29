"""Measure each tool once it has loaded, so pages can reserve the space and nothing jumps. Needs a fresh build in dist/."""
import json, pathlib, sys
R = pathlib.Path(__file__).parents[2]; sys.path.insert(0, str(R/"tests/e2e")); from serve import start; from playwright.sync_api import sync_playwright as P
B = start(4177); H = {}; ex = sorted(p.parent.name for p in (R/"dist/experiment").glob("*/index.html")); L = ["/lab/"+p.parent.name+"/" for p in (R/"dist/lab").glob("*/index.html")]+["/protocol-builder/", "/distribution/gamma/", "/distribution/binomial/", "/distribution/standard-normal/", "/research-challenges/"]
with P() as p:
    b = p.chromium.launch()
    for i, w in enumerate((390, 1280)):
        pg = b.new_page(viewport=dict(width=w, height=900))
        for u in [f"/experiment/{e}/" for e in ex]+L:
            pg.goto(B+u); pg.add_style_tag(content="[data-tool],[data-exp]{min-height:0!important}"); pg.evaluate("async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,30))}}"); pg.wait_for_timeout(350)
            for k, h in pg.evaluate("[...document.querySelectorAll('[data-tool],[data-exp]')].map(e=>[e.dataset.exp||e.dataset.calc||e.dataset.ch||(e.dataset.dist?'dist':'')||e.dataset.part||e.dataset.tool,Math.round(e.getBoundingClientRect().height)])"): H.setdefault(k, [0, 0]); H[k][i] = max(H[k][i], h) if k == "dist" else (H[k][i] or h)
    b.close()
(R/"src/data/heights.json").write_text(json.dumps(H, sort_keys=True)); print(len(H), "tools measured")

"""Draw every brand file from one geometry. The mark: two planes that intersect along a line, drawn so that together they form a T. Run: python3 scripts/bootstrap_brand.py"""
import pathlib, subprocess
R = pathlib.Path(__file__).parents[1]; B = R/"public/branding"; I = R/"public/icons"; B.mkdir(parents=True, exist_ok=True); I.mkdir(parents=True, exist_ok=True)
# 64-unit isometric grid. A horizontal plane meets a vertical plane; the gold segment is their line of intersection.
# Seen together the two planes form a T.
def mark(a, b, c, t=""): return (f'<g {t}><path d="M18 27 L32 34 L46 27 V59 L18 45 Z" fill="{b}"/><path d="M32 5 L61 19.5 L32 34 L3 19.5 Z" fill="{a}"/><path d="M17.5 12.25 L46.5 26.75" stroke="{c}" stroke-width="3.6" fill="none"/></g>')
def svg(w, h, body, bg=None, title="TheoremDrive"): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}"><title>{title}</title>'+(f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else "")+body+"</svg>"
DK, LT = ("#8A80FF", "#4C41C4", "#F2C97F"), ("#5243D9", "#2E2495", "#F0B849")
import matplotlib.textpath as tp, matplotlib.font_manager as fm, urllib.request
def word(txt, size, x, y, col, wt=600):
    """Convert text to outlines so the logo needs no installed font (Inter, SIL Open Font License)."""
    from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont; from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.transformPen import TransformPen
    f = next((R/"node_modules/@fontsource-variable/inter/files").glob("inter-latin-wght-normal.woff2")); F = instantiateVariableFont(TTFont(f), {"wght": wt}); gs, cm = F.getGlyphSet(), F.getBestCmap(); s = size/F["head"].unitsPerEm; out = ""
    for ch in txt: g = cm[ord(ch)]; p = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")); gs[g].draw(TransformPen(p, (s, 0, 0, -s, x, y))); out += p.getCommands(); x += F["hmtx"][g][0]*s-size*.012
    return f'<path d="{out}" fill="{col}"/>', x
def lock(pal, ink, sub):
    w, x = word("TheoremDrive", 34, 74, 43, ink); return x, mark(*pal)+w
for n, pal, ink in (("dark", DK, "#EDF0F8"), ("light", LT, "#10162B")):
    x, b = lock(pal, ink, None); (B/f"logo-{n}.svg").write_text(svg(round(x+4), 64, b)); (B/f"symbol-{n}.svg").write_text(svg(64, 64, mark(*pal)))
x, b = lock(DK, "#EDF0F8", None); w, _ = word("A division of Sahil Lab", 13.2, 75, 62, "#A4ABC1", 450); (B/"logo-primary.svg").write_text(svg(round(x+4), 72, b+w))
mono = '<path d="M18 30.5 L32 37.5 L46 30.5 V59 L18 45 Z" fill="currentColor"/><path d="M32 5 L15.4 13.3 L44.4 27.8 L32 34 L3 19.5 Z M32 5 L61 19.5 L48.6 25.7 L19.6 11.2 Z" fill="currentColor"/>'; (B/"symbol-mono.svg").write_text(svg(64, 64, mono)); w, x = word("TheoremDrive", 34, 74, 43, "currentColor"); (B/"logo-mono.svg").write_text(svg(round(x+4), 64, mono+w))
(I/"favicon.svg").write_text(svg(64, 64, '<rect width="64" height="64" rx="14" fill="#0A0D1C"/>'+mark(*DK, 'transform="translate(5 5) scale(.84)"')))
(I/"app.svg").write_text(svg(64, 64, '<rect width="64" height="64" fill="#0A0D1C"/>'+mark(*DK, 'transform="translate(10 10) scale(.69)"'))); (B/"social.svg").write_text(svg(64, 64, '<rect width="64" height="64" fill="#050711"/>'+mark(*DK, 'transform="translate(14.4 14.4) scale(.55)"')))
import numpy as np
grid = "".join(f'<path d="{d}" fill="none" stroke="#7367F8" stroke-opacity=".34" stroke-width="1"/>' for d in [("M"+" L".join(f"{560+ (u*42+v*19):.1f} {420+(v*17-u*4)-150*np.exp(-((u-8)**2+(v-6)**2)/14)-70*np.exp(-((u-14)**2+(v-11)**2)/9):.1f}" for (u, v) in ln)) for ln in [[(u, v) for u in np.linspace(0, 17, 70)] for v in range(0, 15)]+[[(u, v) for v in np.linspace(0, 14, 60)] for u in range(0, 18)]])
t1, _ = word("TheoremDrive", 84, 200, 176, "#EDF0F8"); t2, _ = word("Every discovery begins with a question.", 34, 80, 560, "#EDF0F8", 500); t3, _ = word("Interactive mathematics, statistics and reproducible research", 25, 80, 270, "#A4ABC1", 420)
(B/"og.svg").write_text(svg(1200, 630, grid+f'<g transform="translate(72 88) scale(1.75)">{mark(*DK)}</g>'+t1+t2+t3, "#050711"))

# Dev helper: turns the HTML from scripts/snapshot.tsx into a PDF with WeasyPrint
# (no browser needed); pdftoppm -png -r 96 makes the PNG. Usage: python snapshot_render.py in.html out.pdf 1440
import sys, re
from weasyprint import HTML, CSS
src, out, width = sys.argv[1], sys.argv[2], int(sys.argv[3])
html = open(src).read()
# WeasyPrint has no viewport units/clamp: resolve clamp(min, pref, max) to a value for this width.
def resolve(m):
    lo, pref, hi = [x.strip() for x in m.group(1).split(",")]
    def px(v):
        v=v.strip()
        if v.endswith("vw"): return float(v[:-2])*width/100
        if v.endswith("px"): return float(v[:-2])
        return None
    p = px(pref)
    if p is None: return lo
    return f"{max(px(lo), min(p, px(hi))):.1f}px"
html = re.sub(r"clamp\(([^()]*)\)", resolve, html)
html = html.replace("100vh", "2000px")
# WeasyPrint does not match max-width media queries to the snapshot width, so apply them
# here: keep the body of each @media (max-width: N) block when width <= N, else drop it.
def media(text):
    out, i = [], 0
    pat = re.compile(r"@media\s*\(max-width:\s*(\d+)px\)\s*\{")
    while True:
        m = pat.search(text, i)
        if not m:
            out.append(text[i:]); break
        out.append(text[i:m.start()])
        depth, j = 1, m.end()
        while depth:
            depth += {"{": 1, "}": -1}.get(text[j], 0); j += 1
        if width <= int(m.group(1)):
            out.append(text[m.end():j - 1])
        i = j
    return "".join(out)
html = media(html)
HTML(string=html, base_url="/").write_pdf(out, stylesheets=[CSS(string=f"@page{{size:{width}px 3200px;margin:0}} html,body{{width:{width}px}} *{{animation:none!important}}")])

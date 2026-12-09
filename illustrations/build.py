"""Fabrique une page autonome (un seul fichier) à partir du catalogue.
python3 build.py "Nom du fichier.html" [LOT]  (sans LOT : tous les lots)"""
import re, sys
from pathlib import Path
here = Path(__file__).parent
html = (here / "catalogue.html").read_text(encoding="utf-8")
def inline(m):
    src = (here / m.group(1)).read_text(encoding="utf-8")
    return "<script>\n" + src + "\n</script>"
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
if len(sys.argv) > 2:
    html = html.replace("<script>\n/* Biche InShape", f"<script>window.DEFAULT_LOT = '{sys.argv[2]}';</script>\n<script>\n/* Biche InShape", 1)
out = here / "dist" / sys.argv[1]
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(out, len(html))

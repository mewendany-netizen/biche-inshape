"""Planches de relecture : chaque exercice à p = 0, 0,5 et 1 (une ligne par exercice, 8 par planche)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
here = Path(__file__).parent
out = here / "shots" / "review"; out.mkdir(parents=True, exist_ok=True)
only = sys.argv[1:] 
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 375, "height": 700}, device_scale_factor=1)
    pg.goto((here / "catalogue.html").as_uri() + "?p=0"); pg.wait_for_timeout(300)
    ids = pg.evaluate("window.Rig.EXOS.map(e => e.id)")
    if only: ids = [i for i in ids if i in only]
    rows = []
    for eid in ids:
        ims = []
        for pv in ["0", "0.5", "1"]:
            pg.goto((here / "catalogue.html").as_uri() + f"?id={eid}&p={pv}"); pg.wait_for_timeout(120)
            f = out / "tmp.png"; pg.query_selector(".scene").screenshot(path=str(f)); ims.append(Image.open(f).copy())
        rows.append((eid, ims))
    b.close()
for k in range(0, len(rows), 8):
    grp = rows[k:k+8]; w, h = grp[0][1][0].size
    sheet = Image.new("RGB", (w * 3 + 20, (h + 22) * len(grp)), "white"); d = ImageDraw.Draw(sheet)
    for i, (eid, ims) in enumerate(grp):
        y = i * (h + 22); d.text((4, y + 4), eid, fill="black")
        for j, im in enumerate(ims): sheet.paste(im, (j * (w + 10), y + 20))
    sheet = sheet.resize((sheet.width * 2 // 3, sheet.height * 2 // 3))
    name = ("fix" if only else "rev") + f"_{k//8:02d}.png"; sheet.save(out / name); print(out / name)

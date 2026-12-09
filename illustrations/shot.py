"""Captures du catalogue : python3 shot.py LOT [t1 t2 ...]
Pour chaque exercice du lot : une planche avec la scène aux instants demandés + les vignettes départ/arrivée."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
here = Path(__file__).parent
out = here / "shots"; out.mkdir(exist_ok=True)
lot = sys.argv[1]
times = sys.argv[2:] or ["1.0", "2.0"]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 375, "height": 900}, device_scale_factor=2)
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    shots = {}
    for t in times:
        pg.goto((here / "catalogue.html").as_uri() + f"?lot={lot}&t={t}")
        pg.wait_for_timeout(300)
        for sec in pg.query_selector_all("section.exo"):
            sid = sec.get_attribute("id")
            scene = sec.query_selector(".scene")
            fn = out / f"{sid}_scene_{t}.png"; scene.screenshot(path=str(fn))
            shots.setdefault(sid, []).append(fn)
            if t == times[0]:
                minis = sec.query_selector(".minis"); fm = out / f"{sid}_minis.png"; minis.screenshot(path=str(fm))
                shots[sid].insert(0, fm)
    b.close()
    for sid, files in shots.items():
        ims = [Image.open(f) for f in files]
        W = max(i.width for i in ims); H = sum(i.height for i in ims) + 10 * len(ims)
        sheet = Image.new("RGB", (W, H), "white"); y = 0
        for i in ims: sheet.paste(i, (0, y)); y += i.height + 10
        sheet = sheet.resize((W // 2, H // 2))
        sheet.save(out / f"sheet_{sid}.png")
        print(out / f"sheet_{sid}.png")
    print("errors:", errors)

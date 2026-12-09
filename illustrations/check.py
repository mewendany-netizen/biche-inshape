"""Contrôle automatique de tous les dessins : nombre, erreurs JavaScript, coordonnées invalides (NaN)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
here = Path(__file__).parent
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto((here / "catalogue.html").as_uri() + "?t=1")
    pg.wait_for_timeout(500)
    res = pg.evaluate("""() => {
      const R = window.Rig, bad = [], ids = new Set(), dup = [];
      for (const e of R.EXOS) {
        if (ids.has(e.id)) dup.push(e.id); ids.add(e.id);
        for (let k = 0; k <= 40; k++) {
          const p = k / 40;
          for (const mini of [false, true]) {
            let s = '';
            try { s = R.render(e, p, 0.5, mini); } catch (err) { bad.push(e.id + ' p=' + p + ' : ' + err); break; }
            if (/NaN|undefined|Infinity/.test(s)) { bad.push(e.id + ' p=' + p + ' : valeur invalide'); break; }
          }
        }
      }
      const lots = {}; for (const e of R.EXOS) lots[e.lot] = (lots[e.lot] || 0) + 1;
      return { n: R.EXOS.length, lots, bad, dup, sansConsigne: R.EXOS.filter(e => !(e.consignes || []).length).map(e => e.id) };
    }""")
    print("dessins :", res["n"], res["lots"])
    print("problèmes :", res["bad"] or "aucun")
    print("doublons :", res["dup"] or "aucun", "| sans consigne :", res["sansConsigne"] or "aucun")
    print("erreurs JS :", errs or "aucune")
    b.close()

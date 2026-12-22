"""Hors connexion : l'app chargée une fois, puis sans réseau, s'ouvre et marche (service worker).
Usage : python3 tests-visuels/hors-ligne.py   (avec `npx vite preview --port 4173` lancé après `npm run build`)
"""
import json
from playwright.sync_api import sync_playwright
s=json.load(open('tests-visuels/donnees/semaine-2-mercredi.json'))
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':375,'height':667}); pg=ctx.new_page()
    err=[]; pg.on('pageerror',lambda e: err.append(str(e)))
    pg.goto('http://localhost:4173/?date='+s['date']); pg.wait_for_timeout(500)
    pg.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    pg.wait_for_timeout(1500)
    print('sw contrôle :', pg.evaluate("!!navigator.serviceWorker.controller") or 'pas encore')
    pg.reload(); pg.wait_for_timeout(800)
    print(pg.evaluate('caches.keys().then(k=>Promise.all(k.map(n=>caches.open(n).then(c=>c.keys()).then(r=>r.length))))'))
    print('sw contrôle après rechargement :', pg.evaluate("!!navigator.serviceWorker.controller"))
    ctx.set_offline(True)
    pg.goto('http://localhost:4173/?date='+s['date']); pg.wait_for_timeout(1000)
    print('titre hors ligne :', pg.locator('h1').first.inner_text()); pg.locator('nav >> text=Exercices').click(); pg.wait_for_timeout(300)
    print('dessin chargé :', pg.evaluate("!!window.Rig && window.Rig.EXOS.length"))
    print('polices :', pg.evaluate("document.fonts.check('600 20px Fredoka')"))
    
    pg.screenshot(path='tests-visuels/resultats/hors-ligne.png')
    print('erreurs', err)
    assert not err
    b.close()

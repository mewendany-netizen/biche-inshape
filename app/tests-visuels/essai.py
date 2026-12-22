"""Semaine d'essai dans le navigateur : signaler un souci (capture gardée), l'envoyer à Mewen, puis la fin de l'essai
efface ses données et garde les réglages de la salle.
Usage : python3 tests-visuels/essai.py   (avec `npx vite preview --port 4173` lancé après `npm run build`)
"""
import json, os
from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
URL = 'http://localhost:4173/'
ECRIRE = """async ([texte, essai]) => { localStorage.clear(); await new Promise((ok) => { const r = indexedDB.open('biche-inshape', 1);
 r.onupgradeneeded = () => r.result.createObjectStore('donnees'); r.onsuccess = () => { const t = r.result.transaction('donnees', 'readwrite');
 const o = t.objectStore('donnees'); o.clear(); o.put(texte, 'etat'); if (essai) o.put(essai, 'essai'); t.oncomplete = () => { r.result.close(); ok(); }; }; }); }"""
LIRE = """async (cle) => await new Promise((ok) => { const r = indexedDB.open('biche-inshape', 1); r.onsuccess = () => { const g = r.result.transaction('donnees').objectStore('donnees').get(cle); g.onsuccess = () => ok(g.result ?? null); }; })"""

def ouvrir(page, scen):
    s = json.load(open(os.path.join(ICI, 'donnees', scen + '.json')))
    page.goto(URL + 'biche/semaine-01.svg')
    page.evaluate(ECRIRE, [s['fichier'], s['essai']])
    page.goto(URL + '?date=' + s['date'])
    page.wait_for_timeout(700)

with sync_playwright() as p:
    nav = p.chromium.launch()
    ctx = nav.new_context(viewport={'width': 375, 'height': 667}, accept_downloads=True)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    erreurs = []
    page.on('pageerror', lambda e: erreurs.append(str(e)))
    # 1. Pendant l'essai : signaler un souci
    ouvrir(page, 'essai-en-cours')
    page.get_by_role('button', name="Essai · Signaler un souci").click()
    page.get_by_role('button', name='Garder pour Mewen').click(timeout=15000)
    page.wait_for_timeout(300)
    soucis = json.loads(page.evaluate(LIRE, 'soucis'))
    assert len(soucis) == 1 and soucis[0]['image'].startswith('data:image/png'), 'souci non gardé'
    print('souci gardé avec capture :', len(soucis[0]['image']) // 1024, 'Ko')
    # 2. L'envoyer à Mewen (Réglages) : une page HTML avec la capture
    page.get_by_role('button', name='Réglages').click()
    with page.expect_download() as dl:
        page.get_by_role('button', name='Envoyer à Mewen').click()
    html = open(dl.value.path()).read()
    assert 'Souci n° 1' in html and 'data:image/png' in html
    print('page pour Mewen :', dl.value.suggested_filename)
    # 3. Un réglage de salle changé pendant l'essai : plus petit disque 5 kg
    page.get_by_role('button', name='Mon plus petit disque').click()
    page.get_by_role('button', name='5 kg', exact=True).click()
    page.wait_for_timeout(200)
    # 4. Le jour du départ : fin de l'essai
    page.goto(URL + '?date=2026-12-07')
    page.wait_for_timeout(700)
    page.get_by_text("La semaine d'essai est finie").wait_for()
    page.get_by_role('button', name="C'est parti !").click()
    page.wait_for_timeout(400)
    essai = page.evaluate(LIRE, 'essai')
    reel = json.loads(page.evaluate(LIRE, 'etat'))['etat']
    assert essai is None, "les données de l'essai ne sont pas effacées"
    assert reel['journal'] == [] and reel['materiel']['plusPetitDisque'] == 5000
    assert page.get_by_role('button', name='Démarrer').count() == 1
    print("fin de l'essai : données effacées, réglage de la salle gardé, séance du jour proposée")
    print('erreurs JS :', erreurs or 'aucune')
    assert not erreurs
    nav.close()

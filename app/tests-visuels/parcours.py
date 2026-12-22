"""Parcours complet d'une séance dans le navigateur (chronos accélérés), avec captures de chaque étape.

Usage : python3 tests-visuels/parcours.py <url> <dossier-donnees> <dossier-sortie> [moteur] [scenario] [max-etapes]
Vérifie : aucune erreur JavaScript, la séance va jusqu'à l'accueil et elle est enregistrée.
"""
import json, os, sys
from playwright.sync_api import sync_playwright

URL, DONNEES, SORTIE = sys.argv[1], sys.argv[2], sys.argv[3]
MOTEUR = sys.argv[4] if len(sys.argv) > 4 else 'webkit'
SCEN = sys.argv[5] if len(sys.argv) > 5 else 'semaine-2-mercredi'
MAX = int(sys.argv[6]) if len(sys.argv) > 6 else 400
os.makedirs(SORTIE, exist_ok=True)

ECRIRE = """async (texte) => {
  localStorage.clear();
  await new Promise((ok, ko) => {
    const r = indexedDB.open('biche-inshape', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('donnees');
    r.onsuccess = () => { const t = r.result.transaction('donnees', 'readwrite'); t.objectStore('donnees').put(texte, 'etat'); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = ko; };
  });
}"""
LIRE = """async () => await new Promise((ok) => { const r = indexedDB.open('biche-inshape', 1); r.onsuccess = () => { const g = r.result.transaction('donnees').objectStore('donnees').get('etat'); g.onsuccess = () => ok(g.result); }; })"""

# Boutons à toucher, dans l'ordre de préférence (un seul visible à la fois en principe)
ACTIONS = ['Suivant', 'Lancer le chrono', 'Fait', "C'est parti", 'Série terminée', '2 à 4', 'Terminé', 'Continuer', 'Valider', 'Non, aucune', "Retour à l'accueil"]

s = json.load(open(os.path.join(DONNEES, SCEN + '.json')))
with sync_playwright() as p:
    nav = getattr(p, MOTEUR).launch()
    ctx = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=1, locale='fr-FR')
    page = ctx.new_page()
    page.set_default_timeout(4000)
    erreurs = []
    page.on('pageerror', lambda e: erreurs.append(str(e)))
    page.goto(URL + 'biche/semaine-01.svg')
    page.evaluate(ECRIRE, s['fichier'])
    page.clock.install()
    page.goto(URL + '?date=' + s['date'])
    page.wait_for_timeout(500)
    avant = len(json.loads(page.evaluate(LIRE))['etat']['journal'])
    d = page.get_by_role('button', name='Démarrer')
    (d if d.count() else page.get_by_role('button', name='Maintenant')).first.click()
    n = 0
    vues = []
    while n < MAX:
        n += 1
        page.wait_for_timeout(60)
        titre = page.locator('h1').first.inner_text() if page.locator('h1').count() else ''
        if page.get_by_text('Souffle un peu').count():
            vues.append('repos')
            page.get_by_role('button', name='Passer').click()
            continue
        if page.get_by_text('Prête ?').count() or page.get_by_text("L'écran passe tout seul").count() or page.get_by_text('Change de côté', exact=True).count():
            vues.append('chrono:' + titre)
            page.clock.run_for(4000)
            continue
        if page.get_by_text('Comment c’était ?').count() or page.get_by_text("Comment c'était ?").count():
            vues.append('fin')
            if n < 400: page.screenshot(path=os.path.join(SORTIE, 'fin.png'))
            page.get_by_role('button', name='Bien').click()
        if page.get_by_text('Muscles travaillés aujourd').count():
            vues.append('muscles')
            page.screenshot(path=os.path.join(SORTIE, 'muscles.png'))
        if page.get_by_text('Et chaque exo ?').count():
            vues.append('avis')
            page.screenshot(path=os.path.join(SORTIE, 'avis.png'))
        if page.get_by_text('Tu aurais pu en faire combien de plus ?').count():
            vues.append('question')
            if 'question' not in [v for v in vues[:-1]]: page.screenshot(path=os.path.join(SORTIE, 'question.png'))
        fait = False
        for a in ACTIONS:
            b = page.get_by_role('button', name=a, exact=False)
            if b.count() and b.first.is_visible() and b.first.is_enabled():
                if a == 'Série terminée' and 'serie' not in vues: page.screenshot(path=os.path.join(SORTIE, 'serie.png'))
                vues.append(a + ':' + titre)
                b.first.click()
                fait = True
                break
        if not fait:
            page.screenshot(path=os.path.join(SORTIE, 'bloque.png'))
            print('BLOQUÉ sur', titre)
            break
        if a == "Retour à l'accueil":
            break
    page.wait_for_timeout(300)
    apres = json.loads(page.evaluate(LIRE))['etat']['journal']
    page.screenshot(path=os.path.join(SORTIE, 'accueil-apres.png'))
    print('étapes :', n, '| journal :', avant, '→', len(apres))
    print('séries faites :', sum(x['faites'] for x in apres[-1]['exos']) if len(apres) > avant else 0)
    print('erreurs JS :', erreurs or 'aucune')
    print(' > '.join(v.split(':')[0] for v in vues[:60]))
    nav.close()

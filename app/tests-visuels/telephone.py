"""Changer de téléphone et repartir de zéro, dans le navigateur.
1. Export sur un iPhone SE, import sur un téléphone vierge d'une autre taille : mêmes données, et elles restent.
2. Export et import pendant la semaine d'essai : ce sont les vraies données qui voyagent, et l'import survit à l'essai.
3. « Tout effacer » : l'app est identique à un premier lancement.
Usage : python3 tests-visuels/telephone.py   (avec `npx vite preview --port 4173` lancé après `npm run build`)
"""
import json, os
from playwright.sync_api import sync_playwright
from essai_outils import ECRIRE, LIRE, URL, scenario

def poser(page, nom):
    s = scenario(nom)
    page.goto(URL + 'biche/semaine-01.svg')
    page.evaluate(ECRIRE, [s['fichier'], s.get('essai')])
    page.goto(URL + '?date=' + s['date'])
    page.wait_for_timeout(700)
    return s

def etat(page, cle='etat'):
    t = page.evaluate(LIRE, cle)
    return json.loads(t)['etat'] if t else None

def reglages(page):
    page.get_by_role('button', name='Réglages').click()

def exporter(page):
    reglages(page)
    with page.expect_download() as dl:
        page.get_by_role('button', name='Exporter', exact=True).click()
    page.wait_for_timeout(300)
    return dl.value.path()

def importer(page, fichier):
    page.locator('input[type=file]').set_input_files({'name': 'copie.json', 'mimeType': 'application/json', 'buffer': open(fichier, 'rb').read()})
    page.get_by_role('button', name='Remplacer').click()
    page.wait_for_timeout(300)

def souvenirs(page):
    return page.evaluate("() => [localStorage.getItem('biche-inshape:seance-en-cours'), JSON.parse(localStorage.getItem('biche-inshape:memo') || 'null')]")

with sync_playwright() as p:
    nav = p.chromium.launch()
    erreurs = []
    def telephone(w, h):
        page = nav.new_context(viewport={'width': w, 'height': h}, accept_downloads=True).new_page()
        page.set_default_timeout(5000)
        page.on('pageerror', lambda e: erreurs.append(str(e)))
        return page

    # 1. Changer de téléphone, vers plusieurs tailles d'écran
    for scen in ('semaine-2-mercredi', '12-mois'):
        ancien = telephone(375, 667)
        s = poser(ancien, scen)
        fichier = exporter(ancien)
        avant = etat(ancien)
        assert avant['journal'], 'scénario sans séance'
        for w, h in ((390, 844), (402, 874), (440, 956), (360, 740)):
            neuf = telephone(w, h)
            neuf.goto(URL + '?date=' + s['date'])
            neuf.wait_for_timeout(700)
            assert etat(neuf)['journal'] == [], 'un téléphone neuf doit être vierge'
            reglages(neuf)
            importer(neuf, fichier)
            assert etat(neuf) == avant, 'données différentes après import'
            neuf.reload(); neuf.wait_for_timeout(700)
            assert etat(neuf) == avant, 'données perdues après relance'
            assert neuf.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'débordement en {w}'
        print(f'{scen} : {len(avant["journal"])} séances retrouvées à l\'identique sur 4 autres tailles d\'écran')

    # 2. Pendant la semaine d'essai
    a = telephone(375, 667)
    poser(a, 'essai-en-cours')
    reel = etat(a)
    f = exporter(a)
    copie = json.load(open(f))['etat']
    assert {**copie, 'derniereCopie': None} == {**reel, 'derniereCopie': None}, "l'export pendant l'essai doit contenir les vraies données"
    importer(a, fichier)
    assert etat(a) == avant and etat(a, 'essai') is None, "l'import pendant l'essai doit remplacer les vraies données"
    print("pendant l'essai : export et import portent sur les vraies données")

    # 3. Tout effacer
    for scen in ('semaine-2-mercredi', '12-mois', 'essai-en-cours'):
        b, neuf = telephone(375, 667), telephone(375, 667)
        s = poser(b, scen)
        neuf.goto(URL + '?date=' + s['date']); neuf.wait_for_timeout(700)
        depart = etat(b)
        reglages(b)
        b.get_by_role('button', name='Tout effacer et repartir de zéro').click()
        b.get_by_role('button', name='Garder mes données').click()
        assert etat(b) == depart, 'annuler ne doit rien effacer'
        b.get_by_role('button', name='Tout effacer et repartir de zéro').click()
        b.get_by_role('button', name='Continuer', exact=True).click()
        assert etat(b) == depart, 'rien ne doit partir avant la 2e confirmation'
        if scen == 'semaine-2-mercredi': b.screenshot(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'resultats', 'tout-effacer.png'))
        b.get_by_role('button', name='Tout effacer', exact=True).click()
        b.wait_for_timeout(300)
        for _ in range(2):
            assert etat(b) == etat(neuf), 'pas identique à une app neuve'
            assert etat(b, 'essai') is None and b.evaluate(LIRE, 'soucis') is None
            film, memo = souvenirs(b)
            assert film is None and not any((memo or {}).values())
            assert b.locator('body').inner_text() == neuf.locator('body').inner_text(), 'écran différent du premier lancement'
            b.reload(); b.wait_for_timeout(700)
    print('tout effacer : identique à un premier lancement (3 cas), 2 confirmations')
    print('erreurs JS :', erreurs or 'aucune')
    assert not erreurs
    nav.close()

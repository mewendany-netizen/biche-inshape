"""Captures d'écran de l'app (375 × 667, comme l'iPhone SE 2022).

Usage : python3 tests-visuels/captures.py <url> <dossier-donnees> <dossier-sortie> [moteur] [scenario...]
moteur : webkit (Safari) ou chromium. Chaque capture suit un petit parcours (clics) depuis un scénario.
"""
import json, sys, os
from playwright.sync_api import sync_playwright

URL, DONNEES, SORTIE = sys.argv[1], sys.argv[2], sys.argv[3]
MOTEUR = sys.argv[4] if len(sys.argv) > 4 else 'webkit'
FILTRE = sys.argv[5:]
os.makedirs(SORTIE, exist_ok=True)

ECRIRE = """async ([texte, film]) => {
  localStorage.clear();
  if (film) localStorage.setItem('biche-inshape:seance-en-cours', film);
  await new Promise((ok, ko) => {
    const r = indexedDB.open('biche-inshape', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('donnees');
    r.onsuccess = () => { const t = r.result.transaction('donnees', 'readwrite'); t.objectStore('donnees').put(texte, 'etat'); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = ko; };
    r.onerror = ko;
  });
}"""

def ouvrir(page, scenario):
    s = json.load(open(os.path.join(DONNEES, scenario + '.json')))
    page.goto(URL + 'biche/semaine-01.svg')  # même origine, sans lancer l'app
    page.evaluate(ECRIRE, [s['fichier'], s.get('film')])
    page.goto(URL + '?date=' + s['date'])
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(300)

# (nom de la capture, scénario, actions)
PARCOURS = [
    ('01-accueil-seance', 'semaine-2-mercredi', []),
    ('02-accueil-repos', 'semaine-2-jeudi-repos', []),
    ('03-seance-manquee', 'seance-manquee', []),
    ('04-avant-depart', 'avant-depart', []),
    ('05-jour-1', 'jour-1', []),
    ('06-calendrier', 'semaine-2-mercredi', [('clic', 'text=Tout voir')]),
    ('07-seance-passee', 'semaine-2-mercredi', [('clic', 'text=Tout voir'), ('clic', 'text=Lun 14 · Fessiers A')]),
    ('08-corps', 'semaine-2-mercredi', [('clic', 'nav >> text=Mon corps')]),
    ('09-focus', 'semaine-2-mercredi', [('clic', 'nav >> text=Mon corps'), ('clic', 'text=Focus du jour')]),
    ('10-biche', 'semaine-2-mercredi', [('clic', '[aria-label="Voir ma biche"]')]),
    ('11-exercices', 'semaine-2-mercredi', [('clic', 'nav >> text=Exercices')]),
    ('12-fiche', 'semaine-2-mercredi', [('clic', 'nav >> text=Exercices'), ('clic', 'text=RDL haltères')]),
    ('13-notes', 'semaine-2-mercredi', [('clic', 'nav >> text=Notes')]),
    ('14-reglages', 'semaine-2-mercredi', [('clic', '[aria-label="Réglages"]')]),
    ('15-materiel', 'semaine-2-mercredi', [('clic', '[aria-label="Réglages"]'), ('clic', 'text=Mon matériel')]),
    ('16-seance-echauffement', 'semaine-2-mercredi', [('clic', 'text=Démarrer')]),
    ('17-seance-chrono-pret', 'semaine-2-mercredi', [('clic', 'text=Démarrer'), ('clic', 'text=Lancer le chrono')]),
    ('18-seance-approche', 'semaine-2-mercredi', [('clic', 'text=Démarrer')] + [('clic', 'button:has-text("Suivant"), button:has-text("Lancer le chrono")', 'echauf')] ),
    ('19-bilan', 'semaine-13', []),
    ('20-semaine-13-accueil', 'semaine-13', []),
    ('21-12-mois-calendrier', '12-mois', [('clic', 'text=Calendrier')]),
    ('23-serie', 'en-seance', []),
    ('24-remplacer', 'en-seance', [('clic', 'text=Remplacer')]),
    ('25-infos', 'en-seance', [('clic', '[aria-label="Plus d\'infos sur l\'exercice"]')]),
    ('26-serie-test', 'en-seance-test', []),
    ('27-charges-lourdes', 'charges-lourdes', []),
    ('28-quitter', 'en-seance', [('clic', '[aria-label="Quitter la séance"]')]),
    ('29-seance-prevue', 'semaine-2-mercredi', [('clic', 'h2:has-text("Haut du corps")')]),
    ('30-fin-programme', '12-mois', []),
    ('31-fiche-longue', 'semaine-2-mercredi', [('clic', 'nav >> text=Exercices'), ('clic', 'text=Élévations latérales poulie')]),
    ('22-en-plus', 'semaine-2-jeudi-repos', [('clic', 'text=Faire une séance en plus'), ('clic', 'text=Bras')]),
]

with sync_playwright() as p:
    nav = getattr(p, MOTEUR).launch()
    for nom, scen, actions in PARCOURS:
        if FILTRE and not any(f in nom for f in FILTRE): continue
        ctx = nav.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, locale='fr-FR')
        page = ctx.new_page()
        page.set_default_timeout(5000)
        erreurs = []
        page.on('pageerror', lambda e: erreurs.append(str(e)))
        ouvrir(page, scen)
        try:
            for a in actions:
                if a[0] == 'clic' and len(a) == 3 and a[2] == 'echauf':
                    for _ in range(7):
                        b = page.locator('button:has-text("Suivant")')
                        if b.count(): b.first.click(); page.wait_for_timeout(150)
                    continue
                page.locator(a[1]).first.click()
                page.wait_for_timeout(250)
        except Exception as e:
            erreurs.append('action : ' + str(e)[:200])
        page.screenshot(path=os.path.join(SORTIE, nom + '.png'))
        print(nom, flush=True, end=' ')
        print( 'ERREURS: ' + ' | '.join(erreurs) if erreurs else 'ok')
        ctx.close()
    nav.close()

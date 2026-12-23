"""Tests d'affichage dans WebKit (le moteur de Safari), version WebKitGTK pilotée par WebDriver.

Usage : npm run captures -- [--references] [filtre...]
- Sert app/dist (après `npm run build`) avec une page « cadre » qui affiche l'app à la taille exacte du téléphone.
- Tailles : iPhone SE 2022 (375 × 667), grand iPhone (430 × 932), texte agrandi 125 % et 150 % (sur l'iPhone SE).
- Compare chaque capture à sa référence (captures/references/) ; `--references` les (ré)écrit.
- Vérifie aussi : pas d'erreur JavaScript, rien ne dépasse en largeur, les 50 images de la biche se chargent.
Résultats : captures/resultats/ (captures, différences, rapport.txt).
"""
import functools, http.server, json, os, shutil, socketserver, sys, threading, time
from PIL import Image, ImageChops
from selenium import webdriver
from selenium.webdriver.common.by import By

ICI = os.path.dirname(os.path.abspath(__file__))

DIST = os.path.join(ICI, '..', 'dist')
DONNEES = os.path.join(ICI, 'donnees')
REFS = os.path.join(ICI, 'references')
SORTIE = os.path.join(ICI, 'resultats')
ECRANS = json.load(open(os.path.join(DONNEES, 'ecrans.json')))  # écrit par preparer.ts, d'après e2e/ecrans.ts
ATTENTE = {'41-essai-souci': 2.5}  # la capture dans l'app prend un moment
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ECRIRE_REFS = '--references' in sys.argv
TAILLES = [('se', 375, 667, 1.0), ('grand', 430, 932, 1.0), ('texte-125', 375, 667, 1.25), ('texte-150', 375, 667, 1.5)]
# Texte agrandi : seulement quelques écrans types (Safari agrandit toute la page, comme un zoom)
ECRANS_TEXTE = {'01-accueil-seance', '02-accueil-repos', '08-corps', '12-fiche', '14-reglages', '23-serie', '26-serie-test', '28-charge-barre-longue', '30-repos-10-min', '44-chrono-echauffement'}
ECRANS_GRAND = {'01-accueil-seance', '02-accueil-repos', '06-calendrier', '08-corps', '10-biche', '11-exercices', '12-fiche', '13-notes', '14-reglages', '23-serie', '30-repos-10-min'}

CADRE = """<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#888}
#c{position:absolute;left:0;top:0;border:0;transform-origin:0 0}</style></head><body><iframe id="c"></iframe>
<div id="biches"></div></body></html>"""

ECRIRE = """const [texte, film, essai, fini] = arguments;
(async () => {
  localStorage.clear();
  if (film) localStorage.setItem('biche-inshape:seance-en-cours', film);
  if ('serviceWorker' in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  await new Promise((ok, ko) => { const d = indexedDB.deleteDatabase('biche-inshape'); d.onsuccess = ok; d.onerror = ok; d.onblocked = ok; });
  await new Promise((ok, ko) => {
    const r = indexedDB.open('biche-inshape', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('donnees');
    r.onsuccess = () => { const t = r.result.transaction('donnees', 'readwrite'); t.objectStore('donnees').put(texte, 'etat'); if (essai) t.objectStore('donnees').put(essai, 'essai'); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = ko; };
    r.onerror = ko;
  });
})().then(() => fini('ok'), (e) => fini(String(e)));"""

DEBORDE = """const d = document.querySelector('#c').contentDocument; const w = d.documentElement.clientWidth; const out = [];
for (const e of d.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > w + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('[style*="overflow-x: auto"]') && !e.closest('svg')) out.push((e.tagName + ' ' + (e.textContent || '').trim().slice(0, 30))); }
return out.slice(0, 5);"""


def servir():
    racine = os.path.join(SORTIE, 'site')
    shutil.rmtree(racine, ignore_errors=True)
    shutil.copytree(DIST, racine)
    open(os.path.join(racine, 'cadre.html'), 'w').write(CADRE)
    os.remove(os.path.join(racine, 'sw.js'))  # pas de cache entre deux captures
    class Silencieux(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Silencieux, directory=racine)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 4175), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:4175/'


def xpath(sel):
    if sel.startswith('nav >> text='):
        t = sel[len('nav >> text='):]
        return f"//nav//button[contains(normalize-space(.), {json.dumps(t, ensure_ascii=False)})]"
    if sel.startswith('text='):
        t = sel[len('text='):]
        return f"(//button[contains(normalize-space(.), {json.dumps(t, ensure_ascii=False)})] | //*[normalize-space(text())={json.dumps(t, ensure_ascii=False)}])"
    if sel.startswith('h2:has-text('):
        t = sel[len('h2:has-text('):-1]
        return f"//h2[contains(normalize-space(.), {t})]"
    return None


def main():
    os.environ.setdefault('WEBKIT_DISABLE_COMPOSITING_MODE', '1')
    os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE', '1')
    os.makedirs(SORTIE, exist_ok=True)
    base = servir()
    o = webdriver.WebKitGTKOptions()
    o.binary_location = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'
    o.add_argument('--automation')
    d = webdriver.WebKitGTK(options=o)
    d.set_window_size(1000, 1100)
    d.set_script_timeout(20)
    rapport, ko = [], 0
    try:
        # Les 50 images de la biche
        d.get(base + 'cadre.html')
        d.execute_script("""const b = document.getElementById('biches'); for (const t of ['semaine', 'dort']) for (let i = 1; i <= 25; i++) { const im = new Image(); im.src = './biche/' + t + '-' + String(i).padStart(2, '0') + '.svg'; b.appendChild(im); }""")
        time.sleep(1.5)
        n = d.execute_script("return [...document.querySelectorAll('#biches img')].filter(i => i.complete && i.naturalWidth > 0).length")
        rapport.append(f'Images de la biche chargées : {n}/50')
        ko += n != 50
        for nom, scen, actions in ECRANS:
            if ARGS and not any(a in nom for a in ARGS):
                continue
            s = json.load(open(os.path.join(DONNEES, scen + '.json')))
            for taille, w, h, zoom in TAILLES:
                if taille == 'grand' and nom not in ECRANS_GRAND:
                    continue
                if taille.startswith('texte') and nom not in ECRANS_TEXTE:
                    continue
                d.switch_to.default_content()
                d.get(base + 'cadre.html')
                d.execute_async_script(ECRIRE, s['fichier'], s.get('film'), s.get('essai'))
                # Texte agrandi = la page est zoomée : la largeur utile en points CSS diminue
                cw, ch = round(w / zoom), round(h / zoom)
                d.execute_script(f"const c = document.getElementById('c'); c.style.width = '{cw}px'; c.style.height = '{ch}px'; c.style.transform = 'scale({zoom})'; window.__err = []; c.src = './?fige&date={s['date']}'; c.onload = () => {{ c.contentWindow.addEventListener('error', e => window.__err.push(String(e.message))); c.contentWindow.addEventListener('unhandledrejection', e => window.__err.push(String(e.reason))); }};")
                time.sleep(1.2)
                erreurs = []
                d.switch_to.frame(d.find_element(By.ID, 'c'))
                for sel in actions:
                    try:
                        x = xpath(sel)
                        els = d.find_elements(By.XPATH, x) if x else d.find_elements(By.CSS_SELECTOR, sel)
                        els = [e for e in els if e.is_displayed()]
                        if not els:
                            raise RuntimeError('introuvable : ' + sel)
                        d.execute_script('arguments[0].click()', els[0])
                        time.sleep(0.5)
                    except Exception as e:  # noqa: BLE001
                        erreurs.append(str(e).split('\n')[0][:120])
                time.sleep(ATTENTE.get(nom, 0))
                d.switch_to.default_content()
                time.sleep(0.3)
                deborde = d.execute_script(DEBORDE)
                erreurs += d.execute_script('return window.__err || []')
                fichier = f'{nom}--{taille}.png'
                chemin = os.path.join(SORTIE, fichier)
                # Capture de toute la fenêtre, puis découpe du cadre du téléphone
                d.save_screenshot(chemin)
                im = Image.open(chemin).convert('RGB')
                ratio = im.size[0] / d.execute_script('return innerWidth')
                im = im.crop((0, 0, round(w * ratio), round(h * ratio)))
                if im.size != (w, h):
                    im = im.resize((w, h))
                im.save(chemin)
                ref = os.path.join(REFS, fichier)
                ecart = ''
                if ECRIRE_REFS:
                    os.makedirs(REFS, exist_ok=True)
                    shutil.copy(chemin, ref)
                elif os.path.exists(ref):
                    diff = ImageChops.difference(Image.open(ref).convert('RGB'), im)
                    px = diff.convert('L').point(lambda v: 255 if v > 40 else 0).histogram()[255]
                    part = px / (w * h)
                    if part > 0.002:
                        ecart = f'DIFFÉRENT de la référence ({part:.1%} des points)'
                        diff.save(os.path.join(SORTIE, f'{nom}--{taille}--diff.png'))
                else:
                    ecart = 'pas de référence'
                probleme = erreurs or deborde or ecart.startswith('DIFF')
                ko += bool(probleme)
                ligne = f"{'KO' if probleme else 'ok'}  {nom} [{taille}]"
                if erreurs: ligne += '  erreurs : ' + ' | '.join(erreurs)
                if deborde: ligne += '  dépasse en largeur : ' + ' | '.join(deborde)
                if ecart: ligne += '  ' + ecart
                rapport.append(ligne)
                print(ligne, flush=True)
    finally:
        d.quit()
    rapport.append(f'\n{ko} problème(s)')
    open(os.path.join(SORTIE, 'rapport.txt'), 'w').write('\n'.join(rapport) + '\n')
    print(rapport[0], '|', rapport[-1].strip())
    sys.exit(1 if ko else 0)


if __name__ == '__main__':
    main()

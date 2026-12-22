"""Icône de l'app (maquette Icone) : fond bleu ciel, tête de la biche au bandeau vert, haltère.
Écrit app/public/icone.svg et les PNG (180 pour l'iPhone, 192 et 512 pour le manifest).
Usage : python3 outils/icone.py   (rendu des PNG avec Playwright Chromium)
"""
import os, re
from playwright.sync_api import sync_playwright

racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(racine, 'maquettes', 'Icone.dc.html')).read()
m = re.search(r'<svg role="img" aria-label="Icône Biche InShape"[^>]*viewBox="([^"]*)">([\s\S]*?)</svg>', s)
vb, contenu = m.group(1), m.group(2)
# Carré plein (iOS arrondit lui-même les coins) ; le dessin occupe 90 % comme sur la maquette (198 / 220).
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'
       f'<rect width="1024" height="1024" fill="#CFE6F7"/>'
       f'<svg x="51" y="51" width="922" height="922" viewBox="{vb}">{contenu}</svg></svg>')
pub = os.path.join(racine, 'app', 'public')
open(os.path.join(pub, 'icone.svg'), 'w').write(svg)
with sync_playwright() as p:
    b = p.chromium.launch()
    for taille, nom in ((180, 'apple-touch-icon.png'), (192, 'icone-192.png'), (512, 'icone-512.png')):
        pg = b.new_page(viewport={'width': taille, 'height': taille})
        pg.set_content(f'<body style="margin:0">{svg.replace("width=\"1024\" height=\"1024\"", f"width=\"{taille}\" height=\"{taille}\"", 1)}</body>')
        pg.screenshot(path=os.path.join(pub, nom), omit_background=False)
        pg.close()
    b.close()
print('icônes écrites dans', pub)

# Biche InShape — l'app

Web app installée sur l'écran d'accueil de l'iPhone d'Yléna. Elle marche sans réseau ; les données restent dans le
téléphone. Le moteur de règles (sans écran) décide des charges et de la progression d'après le cahier des charges.
Tous les poids sont en grammes (nombres entiers) : aucune erreur d'arrondi possible.

## Commandes

- `npm ci` : une seule fois.
- `npm run check` : vérifie les types et lance tous les tests (dont 12 mois simulés).
- `npm run dev` : l'app sur l'ordinateur, qui se recharge à chaque modification. Ajouter `?date=2026-12-16` à
  l'adresse pour se placer à une autre date.
- `npm run build` : construit l'app dans `dist/` (avec le service worker hors connexion).
- `npm run apercu` : montre comment les charges montent sur 25 semaines, dans le cas le plus rapide.

## Tests des parcours (`e2e/`)

`npm run build`, puis `npm run e2e` : un test par parcours de `../VALIDATION.md`, dans Chromium, à la taille de l'iPhone SE.
La première fois : `npx playwright install chromium`. Dans WebKit (Safari) : `npx playwright install webkit`, puis
`npx playwright test --project=iphone`. Un seul parcours : `npm run e2e -- -g P07`.

## Captures d'écran (`captures/`)

`npm run build`, puis `npm run captures`. Chaque écran est photographié dans WebKit (le moteur de Safari, version WebKitGTK) en
375 × 667, sur un grand iPhone et avec le texte agrandi, puis comparé à sa référence (`captures/references/`). Après un
changement voulu : `python3 captures/webkit.py --references`. Rapport : `captures/resultats/rapport.txt`.
Il faut Linux avec `webkit2gtk-driver` et `xvfb` (`Xvfb :99 &`, `export DISPLAY=:99`), et `pip install selenium pillow`.

## Style du code

`npm run lint` vérifie, `npm run ranger` corrige ce qui peut l'être. Où va chaque chose : `../ARCHITECTURE.md`.

## Mise en ligne

Avant chaque nouvelle version : `npm version X.Y.Z --no-git-tag-version`, et une ligne dans `../SUIVI.md` (« Versions »).

L'app est sur https://mewendany-netizen.github.io/biche-inshape/ (GitHub Pages). Une nouvelle version part seulement quand on
lance `.github/workflows/pages.yml` à la main sur GitHub, avec l'accord de Mewen.

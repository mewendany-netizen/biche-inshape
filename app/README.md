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

## Captures d'écran (`tests-visuels/`)

Il faut Python 3 avec `pip install selenium pillow playwright`.

Avant : `npm run build`, puis `npx tsx tests-visuels/scenarios.ts tests-visuels/donnees` (données de test faites
avec le vrai moteur).

- `DISPLAY=:99 python3 tests-visuels/webkit.py` : captures de 36 écrans dans WebKit (le moteur de Safari, version
  WebKitGTK) en 375 × 667, grand iPhone 430 × 932, texte agrandi à 125 % et 150 %. Chaque capture est comparée à sa
  référence (`tests-visuels/references/`) ; `--references` les réécrit après un changement voulu. Vérifie aussi :
  aucune erreur JavaScript, rien ne dépasse en largeur, les 50 images de la biche. Rapport : `resultats/rapport.txt`.
  Il faut `webkit2gtk-driver`, `xvfb` et `selenium` (`Xvfb :99 &` avant).
- `python3 tests-visuels/parcours.py http://localhost:4173/ tests-visuels/donnees <dossier> chromium [scénario]` :
  une séance complète, chronos accélérés (avec `npx vite preview --port 4173`).
- `python3 tests-visuels/hors-ligne.py` : l'app s'ouvre sans réseau (même serveur).

## Mise en ligne

Préparée, pas activée : voir `../outils/github-pages.yml`. Elle attend l'accord de Mewen.

## Fichiers

- `src/moteur/` : le moteur de règles.
  - `materiel.ts` : « Mes haltères », « Mon plus petit disque », « Mon matériel ».
  - `charges.ts` : charges réelles, pas suivant et précédent, taille du pas, baisses en %, approche, dropset.
  - `affichage.ts` : textes des charges (« 22,5 kg (barre + 1,25 kg de chaque côté) »).
  - `progression.ts` : séance test, progression double, 3 cas de hausse, montée série par série, plateau…
  - `bibliotheque.ts` : les 76 exercices. `programme.ts` : les séances de chaque semaine.
  - `rythme.ts` : semaines faites, reprise, biche, citation. `calendrier.ts` : placement des séances.
  - `app.ts` : le tout relié. `actions.ts` : ce que font les boutons (séance en plus, focus, Remplacer…).
- `src/stockage/` : données du téléphone (IndexedDB), versions, migrations, Exporter et Importer.
- `src/ui/` : les écrans (Preact). `film.ts` : l'enchaînement d'une séance. `logique.ts` : calculs des écrans.
  `ecrans/` : un fichier par groupe d'écrans. `donnees/citations.ts` : les 175 phrases.
- `public/` : images de la biche (`outils/biche.py`), icônes (`outils/icone.py`), manifest.
- `tests/` : un test par règle, 12 mois simulés, 40 semaines de l'app entière, le film d'une séance.

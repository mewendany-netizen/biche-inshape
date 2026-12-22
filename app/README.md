# Biche InShape — l'app

Web app installée sur l'écran d'accueil de l'iPhone d'Yléna. Elle marche sans réseau ; les données restent dans le
téléphone. Le moteur de règles (sans écran) décide des charges et de la progression d'après le cahier des charges.
Tous les poids sont en grammes (nombres entiers) : aucune erreur d'arrondi possible.

## Commandes

- `npm install` : une seule fois.
- `npm run check` : vérifie les types et lance tous les tests (dont 12 mois simulés).
- `npm run dev` : l'app sur l'ordinateur, qui se recharge à chaque modification. Ajouter `?date=2026-12-16` à
  l'adresse pour se placer à une autre date.
- `npm run build` : construit l'app dans `dist/` (avec le service worker hors connexion).
- `npm run apercu` : montre comment les charges montent sur 25 semaines, dans le cas le plus rapide.

## Tests dans le navigateur (`tests-visuels/`)

- `npx tsx tests-visuels/scenarios.ts tests-visuels/donnees` : prépare des données (séances faites avec le vrai moteur).
- `python3 tests-visuels/captures.py http://localhost:4173/ tests-visuels/donnees <dossier> webkit` : captures 375 × 667.
- `python3 tests-visuels/parcours.py …` : une séance complète, chronos accélérés, sans erreur.
- `python3 tests-visuels/hors-ligne.py` : l'app s'ouvre sans réseau.

(Lancer avant : `npm run build` puis `npx vite preview --port 4173`.)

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

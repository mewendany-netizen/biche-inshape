# Dessins des exercices

95 dessins animés : les 79 exercices de la bibliothèque, 2 variantes lestées et les 14 mouvements d'échauffement.

- `rig.js` : le moteur de dessin commun (vue de profil, de face, de dos), le matériel, les repères et le tempo des animations.
- `exos-lot1.js` à `exos-lot7.js` : un fichier par lot. Chaque exercice a son identifiant, son nom officiel (onglet Consignes du cahier des charges), ses 3 consignes, son tempo et son dessin.
- `catalogue.html` : la page de contrôle. Filtres possibles dans l'adresse : `?lot=3`, `?id=rdl-halteres`, `?t=1.5` (fige l'animation à 1,5 s).

## Commandes

```
python3 shot.py 3 0.9 2.4     # captures du lot 3 à 0,9 s et 2,4 s (dossier shots/)
python3 build.py "Tous les dessins.html"   # page autonome (dossier dist/)
```

Le contrôle des dessins (nombre, valeurs invalides, rien dans le sol) est un test : `cd app && npm run e2e -- dessins`.

## Style

Yléna est blonde aux cheveux bouclés (queue de cheval, chouchou bleu). Muscle travaillé en orange (#F08A3C), débardeur vert, legging bleu, contour #24384A, pas de rose. La consigne clé est montrée sur le dessin quand c'est utile (repère pointillé, flèche, étiquette « Serre 1 s »).

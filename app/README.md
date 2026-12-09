# Biche InShape — moteur de règles

Code pur, sans écran : il décide des charges et de la progression d'après le cahier des charges.
Tous les poids sont en grammes (nombres entiers) : aucune erreur d'arrondi possible.

## Commandes

- `npm install` : une seule fois.
- `npm run check` : vérifie les types et lance tous les tests (dont 12 mois simulés).
- `npm run apercu` : montre comment les charges montent sur 25 semaines, dans le cas le plus rapide.

## Fichiers

- `src/moteur/materiel.ts` : « Mes haltères », « Mon plus petit disque », « Mon matériel » (barres, machines à crans ou à disques, poids à vide).
- `src/moteur/charges.ts` : charges réelles, pas suivant et précédent, taille du pas, baisses en % avec garde-fou, séries d'approche, dropset.
- `src/moteur/affichage.ts` : textes des charges (« 22,5 kg (barre + 1,25 kg de chaque côté) »).
- `src/moteur/progression.ts` : séance test, progression double, 3 cas de hausse, montée série par série, « trop dur », plateau, tractions, gainages, séances allégées.
- `tests/` : un test par règle, avec les exemples du cahier des charges, et la simulation de 12 mois.

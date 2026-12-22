# Suivi

## Étapes faites

- 09/12 — Étape 0 : 92 dessins, passe de correction finale.
- 09/12 — Étape 1.1 et 1.2 : charges et progression, 72 tests.
- 22/12 — Étape 1.3 à 1.7 : bibliothèque, programme, rythme libre, calendrier, app reliée ; 125 tests.
- 22/12 — Contrôle de l'existant : 125 tests verts, dessins contrôlés, options TypeScript plus strictes, maquettes copiées
  dans `maquettes/` pour référence.
- 22/12 — Étape 1 terminée (1.8 à 1.14, `app/src/moteur/actions.ts`) : séance en plus, focus du jour, « Remplacer »,
  matériel absent, badge « séance ajustée », réglages et réponses, plan de la semaine, séance manquée, biche, fin du
  programme, notes. 143 tests verts.
- 22/12 — Étape 2 terminée : stockage local (IndexedDB, repli localStorage), versions et migrations, Exporter /
  Importer, rappel du dimanche. 150 tests verts.
- 22/12 — Branche de travail `suite-app` (partie de `main` à jour). Plus aucune fusion dans `main` sans l'accord de Mewen.

## Choix pris (détails manquants)

Les choix faits jusqu'ici sont aussi écrits dans le cahier des charges, onglet Semaine type,
« Précisions de codage » (09/12 et 22/12). Résumé :

- Montée série par série : question après la dernière série à la nouvelle charge ; retour à haut + 3 puis haut + 5.
- Plateau seulement au cycle 2 ; une hausse bloquée par une règle ne compte pas comme une stagnation.
- « 3 × 10/jambe » = fourchette 10-10. Relevé de jambes 10-15, roll-out 6-10, leg curl 10-15.
  Hip thrust une jambe lesté d'un haltère de 4 kg.
- Gros exercice = nom contenant RDL, hip thrust, KAS, squat ou presse. Fourchette large = bras sauf dips, élévations, oiseau.
- Repos en plage : borne haute. Machines à crans affichées « Cran n ».
- Remplaçants non précisés choisis dans le même bloc ; jamais un exercice déjà dans la séance.
- Critères du bloc 3 décidés au début du bloc ; planche lestée et traction sans aide dès que le critère est atteint.

- Séance en plus (option la plus simple) : les exercices de la partie choisie pris dans les séances de la semaine, avec
  leurs séries et leurs charges ; plafond fessiers pour « Fessiers », 26 séries au plus sinon ; « Haut du corps » = dos,
  pecs, épaules, bras, abdos. Après la semaine 25 : celles de la semaine 25.
- Focus du jour (règle fessiers de l'onglet Zone fessiers, étendue aux autres zones) : séance qui a déjà la zone →
  +1 série sur son premier exercice (⭐ d'abord), 1 série de moins à la zone la moins prioritaire (hors superset si
  possible) ; sinon 1 exercice remplacé (2 si le 2e n'est pas un incontournable), jamais les abdos ni un superset.
  Règles de repos : pas de fessiers ni de bras ajoutés si la veille ou le lendemain en a déjà.
- « Remplacer » : seulement avant la 1re série de l'exercice. Dernier recours : un exercice de la même zone qui vise un
  même muscle ; s'il n'y en a plus aucun, l'exercice est retiré de la séance (jamais proposé s'il est indisponible).
- Séance manquée : le jour proposé ne déplace pas les autres séances ; si aucun jour ne respecte les règles, elle est sautée.
- Biche éveillée : jour avec une séance faite ou prévue (pas sautée).
- Avertissement « jour déconseillé » : « Fessiers deux jours de suite : vas-y doucement. » ou « Bras déjà travaillés
  il y a moins de 48 h : vas-y doucement. »

- Fichier d'export : JSON lisible, nommé `biche-inshape-sauvegarde-AAAA-MM-JJ.json`. Un fichier venant d'une version
  plus récente de l'app est refusé avec un message (ouvrir l'app avec internet pour la mettre à jour).

## Problèmes restants

- Aucun à ce stade.

## Pas testable ici

- La semaine d'essai réelle avec Yléna.
- Le comportement exact de Safari sur iPhone (stockage persistant, installation sur l'écran d'accueil) : simulé avec WebKit.

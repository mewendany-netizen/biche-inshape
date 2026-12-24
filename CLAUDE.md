# Biche InShape — règles de travail pour Claude

## Règles de Mewen

- Le plan (PLAN.md) est déjà validé : enchaîne toutes les étapes sans attendre son accord.
- Travaille sur une branche séparée, avec au moins un commit clair par étape.
- Après chaque étape, avant de passer à la suivante :
  1. compare le code à ce qui était prévu dans le plan ;
  2. lance les tests et corrige jusqu'à ce qu'ils passent, sans jamais supprimer ni affaiblir un test pour y arriver ;
  3. nettoie et range sans changer le comportement ;
  4. vérifie que les étapes précédentes marchent toujours.
- Ne commence pas une étape si la précédente est cassée.
- Si un détail manque, choisis l'option la plus simple, note-la dans SUIVI.md et continue.
- Tiens SUIVI.md à jour : étapes faites, choix pris, problèmes restants, ce qui n'a pas pu être testé.
- Arrête-toi seulement si tu es vraiment bloqué, ou avant une action irréversible ou risquée : suppression de données,
  dépense, mise en production, fusion dans main.
- À la fin, relis l'ensemble du projet, relance tous les tests et fais un résumé à Mewen.
- Le cahier des charges a tout prévu : s'y tenir, ne rien changer, ne rien simplifier de soi-même.

## Le projet

- Cahier des charges (fait foi) : Claude Doc https://claude.ai/artifact/PiPUDyVubPMLQEK4iGa3gp.
  La fiche « 00 - LIRE EN PREMIER - Biche InShape » du projet claude.ai dit où tout se trouve.
- Maquettes des écrans (référence visuelle) : artefact Design `26852784-fad4-419a-9cf1-23da47cf0f59`, fichiers `project/*.dc.html`.
- Mewen n'est pas développeur : lui parler en français, phrases courtes, mots simples.

## Le dépôt

- `ARCHITECTURE.md` : où est quoi, et qui dépend de qui. À lire avant de coder.
- `VALIDATION.md` : chaque parcours, son test, les problèmes trouvés et leur état.
- `illustrations/` : les 95 dessins animés (JavaScript sans compilation), contrôlés par `app/e2e/dessins.spec.ts`.
- `app/` : l'app en TypeScript. Dans `app/` :
  - `npm run check` : types et tests des règles. `npm run build` puis `npm run e2e` : tous les parcours.
  - `npm run lint` : linter et formateur. `npm run ranger` : corrige ce qui peut l'être tout seul.
  - `npm run captures` : photos des écrans dans WebKit, comparées aux références.
- GitHub relance lint, tests et parcours (Chromium et WebKit) à chaque envoi : `.github/workflows/tests.yml`.
- `MODIFICATIONS.md` : chaque demande de Mewen, ses conséquences, ses tests. À compléter à chaque nouvelle demande.
- `PLAN.md` : le plan et l'état de chaque étape. `SUIVI.md` : journal des étapes, choix, problèmes, ce qui n'a pas pu être testé.

## Organisation du code

- Un dossier = un rôle, un fichier = une responsabilité. Sens des dépendances : `ui` → `stockage` → `moteur`, jamais l'inverse.
- Une règle du programme va dans `src/moteur/`, jamais dans un écran. Une lecture ou écriture du téléphone va dans `src/stockage/`.
- Un écran = un fichier dans `src/ui/ecrans/`. Un écran n'en importe pas un autre. Ce qui est partagé va dans `src/ui/`.
- Chaque règle, constante ou texte n'existe qu'une fois : chercher avant d'écrire, réutiliser au lieu de recopier.
- Noms en français, clairs, un seul mot par idée. Chaque fichier commence par dire son rôle en une phrase.
- Fonctions courtes. 320 lignes de code au plus par fichier (sauf la progression et les données).
- Un fichier ajouté, retiré ou déplacé : mettre à jour l'arborescence de `ARCHITECTURE.md` (un test le vérifie).
- Un bug : d'abord un test qui échoue, puis la cause, puis chercher la même erreur ailleurs, puis tous les tests, puis un commit.
- Ranger et corriger ne se mélangent jamais dans un même commit.
- Avant chaque commit : `npm run lint`, `npm run check`, `npm run build`, `npm run e2e`.
- Commits : terminer chaque message par les lignes d'attribution demandées par l'environnement.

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

- `illustrations/` : les 92 dessins animés (JavaScript sans compilation). Contrôles : `python3 check.py`, `python3 check_floor.py`.
- `app/` : l'app en TypeScript. Moteur de règles pur dans `src/moteur/`. Commandes : `npm run check` (types + tests).
- `PLAN.md` : le plan et l'état de chaque étape. `SUIVI.md` : journal des étapes, choix, problèmes, ce qui n'a pas pu être testé.
- Commits : terminer chaque message par les lignes d'attribution demandées par l'environnement.

# Modifications demandées par Mewen

Une ligne par demande : ce qui a été demandé, où c'est dans le code, ce que ça touche, le test qui le prouve, le statut.
Relu le 24/12 d'après la conversation, l'historique Git et le cahier des charges. Les chemins partent de `app/`.
P05, P42… : parcours de `VALIDATION.md`, joués dans un vrai navigateur (`e2e/`).

## 1. Demandes sur le programme sportif

| N° | Date | Demande | Fichiers | Conséquences contrôlées | Tests | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | 09/12 | La salle n'a peut-être pas de disques de 1,25 kg | `moteur/materiel.ts`, `moteur/charges.ts`, `ui/ecrans/reglages/MaSalle.tsx` | 2,5 kg par défaut, réglable ; hausses et arrondis suivent ; « Je n'ai pas ce disque » pendant la séance | `charges.test.ts`, P13, P35 | fait |
| S2 | 09/12 | Compter le poids à vide des machines et des barres, modifiable à tout moment | `moteur/materiel.ts`, `ui/ecrans/reglages/MonMateriel.tsx` | Taille des hausses ; « Je ne sais pas » = valeur prudente ; changer de type relance la séance test | `charges.test.ts`, `actions.test.ts`, P35 | fait |
| S3 | 22/12 | Charges bien calées et progressives, 0 blessure | `moteur/progression.ts` | 4 profils × 3 tailles de disque × 25 semaines : jamais plus d'un pas à la fois, jamais de hausse après « dur » | `charges-app.test.ts`, `simulation.test.ts` | fait |
| S4 | 23/12 | Repos : 1 min 30 au plus, 1 min pour les petits muscles | `moteur/bibliotheque.ts` (`reposDe`) | Chrono, « i », fiche, durées ; superset : le plus long des deux | `repos.test.ts`, P05, P12 | fait |
| S5 | 23/12 | Durées des séances recalculées avec ces repos | `moteur/duree.ts` | Accueil, calendrier, séance en plus | `film.test.ts`, `jambes.test.ts` | fait |
| S6 | 23/12 | Nombre de répétitions : finalement aucun changement | aucun | Fourchettes d'origine gardées (voir contradiction C3) | `programme.test.ts` | fait |
| S7 | 24/12 | Règle des 48 h : les bras en fin de séance Fessiers ne comptent pas | `moteur/calendrier.ts` (`brasQuiCompte`) | Placement des séances, avertissement du jour, focus | `calendrier.test.ts`, `prevision.test.ts` | fait |
| S8 | 24/12 | Abduction au pendule à la place de l'abduction machine, gardée en bibliothèque | `moteur/programme.ts`, `moteur/exercices.ts` | Toutes les semaines ; 12 à 15 par jambe ; matériel « pendule » ; remplaçants | `programme.test.ts`, P46 | fait |
| S9 | 24/12 | Rowing assis à la poulie pour débuter, l'haltère ensuite | `moteur/programme.ts` | Semaines 1-2, puis haltère avec sa séance test | `programme.test.ts` | fait |
| S10 | 24/12 | Leg extension et mollets assis, de temps en temps, sans rien dérégler | `moteur/programme.ts` (`jambes`), `moteur/focus.ts`, `moteur/duree.ts`, `moteur/recap.ts`, `ui/couleurs.ts`, `illustrations/exos-lot6.js` | Zone « Jambes » à part : ni fessiers, ni rattrapage, ni bilan, ni focus, ni séance en plus ; + 5 min ; silhouette ; matériel ; « Pas disponible » | `jambes.test.ts` (25 semaines identiques à celles d'avant), P47 | fait |
| S11 | 24/12 | Leg extension : jamais plus de 12 répétitions, quitte à mettre du poids | `moteur/progression.ts` (`sansDepassement`), `moteur/exercices.ts` | 8 à 12 ; pas de « 3 de plus » avant une hausse ; texte « Prochaine hausse » | `jambes.test.ts` | fait |
| S12 | 24/12 | Triceps : la poulie d'abord, comme pour le rowing | `moteur/programme.ts` | Semaines 1-2 : poulie corde ; l'haltère arrive en semaine 3 avec sa séance test | `programme.test.ts` | fait |
| S13 | 24/12 | Arrêter en cas de douleur, consulter si elle persiste | `ui/textes.ts` (`EN_CAS_DE_DOULEUR`) | « i », fiche, « Remplacer » : un seul texte | P48 | fait (la 2e moitié manquait) |
| S14 | 24/12 | Leg curl de temps en temps (proposé à la relecture, accepté par Mewen) | `moteur/programme.ts` (`jambes`), `moteur/exercices.ts` | Fin de Fessiers B, semaines 6, 9, 15, 18, 21, 24 ; zone « Jambes » ; + 5 min ; séance test au premier cran ; charge déjà réglée à la main gardée ; « Pas disponible » : retiré ; semaine légère : 1 série ; jamais dans une séance en plus ; reste du programme identique | `jambes.test.ts`, P47 | fait |

## 2. Demandes sur l'app

| N° | Date | Demande | Fichiers | Conséquences contrôlées | Tests | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | 09/12 | Dessins des exercices, Yléna blonde aux cheveux bouclés, sans erreur | `illustrations/`, `outils/silhouettes.py` | 95 dessins, consignes identiques au cahier | `articulation.test.ts`, `e2e/dessins.spec.ts` | fait |
| A2 | 22/12 | Un « i » clair pour chaque exercice | `ui/donnees/details.ts` | Séance et fiche ; un texte par exercice | `details.test.ts`, P12 | fait |
| A3 | 22/12 | App vierge au départ, tout effacer pour passer sur l'autre téléphone | `ui/ecrans/reglages/ToutEffacer.tsx`, `stockage/` | 2 confirmations ; exporter, importer | P01, P36, P38 | fait |
| A4 | 23/12 | Elle commence quand elle veut | `ui/ecrans/reglages/FeuilleDate.tsx`, `moteur/rythme.ts` | Date de départ modifiable ; rien de « manqué » avant | P02, `rythme.test.ts` | fait |
| A5 | 23/12 | La série « à vide » s'appelle « Test » | `ui/ecrans/seance/` | Série, question | P05 | fait |
| A6 | 23/12 | « Passer » sur tous les exercices en secondes, échauffements compris | `moteur/film.ts`, `moteur/progression.ts`, `ui/chrono.tsx` | La série n'est pas comptée, l'exercice ne devient pas plus dur | `passer.test.ts`, P44 | fait |
| A7 | 24/12 | Calendrier rempli à l'avance (les 4 prochaines semaines) | `moteur/prevision.ts`, `ui/ecrans/calendrier/Mois.tsx` | Rien n'est enregistré ; formule, jours de salle, essai, pause | `prevision.test.ts`, P45 | fait |
| A8 | 24/12 | Les jours s'adaptent seuls, même après 3 semaines de pause ; Yléna n'a rien à faire | `moteur/placement.ts` | Séance manquée, décalée, en plus ; règles entre deux semaines | `prevision.test.ts` (500 personnes simulées), P16 | fait |
| A9 | 24/12 | Le nombre d'exercices affiché doit être juste partout | `ui/ecrans/Exercices.tsx` | Compté tout seul : 79 | `programme.test.ts` | fait |
| A10 | 22/12 | Preuves, tests, code rangé | tout le dépôt | Voir `VALIDATION.md` et `ARCHITECTURE.md` | tous | fait |

## 3. Contradictions : la demande la plus récente l'emporte

| N° | Avant | Maintenant |
| --- | --- | --- |
| C1 | 22/12 : « s'en tenir au cahier des charges, ne rien changer » | Les demandes des 23 et 24/12 le modifient ; le cahier est mis à jour à chaque fois |
| C2 | Cahier : leg extension exclu, mollets jamais travaillés | Ajoutés de temps en temps (S10) |
| C3 | 23/12 : limiter les répétitions, puis « 0 changement » | Rien ne change, sauf le leg extension à 12 au plus (S11) |
| C4 | Cahier : jusqu'à 2 min de repos | 1 min 30 au plus (S4) |
| C5 | Cahier : 48 h entre toutes les séances avec des bras | Seulement entre deux séances du haut du corps (S7) |
| C6 | Cahier : abduction machine incontournable | Abduction au pendule (S8) |
| C7 | Cahier : extension haltère et rowing haltère dès la semaine 1 | Poulie en semaines 1-2 (S9, S12) |
| C8 | « Attends mon accord avant de téléverser » | 24/12 : accord pour envoyer sur GitHub et fusionner dans `main`. La mise en ligne reste une décision à part ; accordée le 25/12 pour la 1.2.0 |

## 4. Corrigé pendant cette relecture

- G14 : après « Passer cet exercice », l'exercice suivant perdait ses séries d'approche ou son écran « Dernier effort ! ».
- G15 : en semaines 1-2, le « i » annonçait 8 à 12 répétitions pour le dos et les pecs ; la séance en demande 10 à 12.
- Consigne de douleur complétée (S13).
- Poids d'exemple des tests et d'une maquette remplacés par des chiffres inventés (le dépôt est public).
- Cahier des charges : repos et durées n'existent plus qu'à un seul endroit (onglet Semaine type) ; abduction, rowing, triceps, 48 h,
  leg extension et mollets corrigés dans tous les tableaux ; le pull-over n'y est plus annoncé dans le Focus du jour, où l'app ne le
  propose jamais.

## 5. Choix sportifs à valider par Mewen (rien n'a été changé)

- **Arrière des cuisses** : réglé en partie par S14 (5 séries une semaine sur trois, 3 sinon ; 6 à 8 en semaines 18 à 21).
- **Dos, épaules, pecs** : une seule fois par semaine jusqu'à la semaine 8. C'est écrit dans le cahier (priorité aux fessiers).
- **Bras deux jours de suite** : possible depuis S7.

# Biche InShape — architecture

## 1. Avant la réorganisation (22/12)

### Rôle des dossiers

| Dossier | Rôle |
| --- | --- |
| `app/src/moteur/` | Les règles du programme : charges, progression, séances, calendrier. Aucun affichage. |
| `app/src/stockage/` | Lire et écrire les données du téléphone, exporter, importer. |
| `app/src/ui/` | Les écrans (Preact). |
| `app/tests/` | Tests des règles. `app/e2e/` : tests des parcours. `app/tests-visuels/` : captures, et anciens scripts Python. |
| `app/scripts/` | Construction (dessins copiés, service worker) et aperçus. |
| `illustrations/` | Les 95 dessins. `outils/` : scripts qui fabriquent les images. `maquettes/` : référence visuelle. |

### Problèmes

- **Dépendance à l'envers** : le stockage lit un fichier de l'interface (`film.ts`), qui est en fait une règle métier.
- **Fourre-tout** : `ui/ecrans/Seance.tsx` (830 lignes, 9 écrans), `ui/ecrans/Reglages.tsx` (3 écrans), `moteur/actions.ts`
  (430 lignes, 8 sujets), `moteur/app.ts` (état, semaine, séance, récap), `ui/logique.ts` (durées, textes, couleurs, récap).
- **Logique mal rangée** : la semaine d'essai (règle) est dans `stockage/` ; le récap « Mon corps » et la durée d'une séance
  (règles) sont dans `ui/` ; la mémoire du téléphone (`memo.ts`) est dans `ui/` ; des écrans importent d'autres écrans.
- **Doublons** : noms des séances (2 fois), « les séances de la semaine » filtrées à la main (6 fois), lecture d'un poids
  tapé (2 fois), liste des 3 consignes (2 fois), état d'un exercice par défaut (4 fois), répétitions en réserve (2 fois).
- **Noms trompeurs** : `moteur/app.ts` et `ui/App.tsx` ; `actions.ts` ; `logique.ts` ; trois « contexte » différents.
- **Code mort** : `JOURS_COURTS_LISTE` ; `moteur/index.ts` (utilisé par les tests seulement).
- **Tests en double** : 4 scripts Python refont ce que font les tests de `e2e/`. Les contrôles des dessins (`check.py`,
  `check_floor.py`) affichent les problèmes mais n'échouent jamais.
- Dépendances circulaires : aucune.

## 2. La structure (en place depuis le 22/12)

Trois parties, qui dépendent toujours dans le même sens : **`ui` → `stockage` → `moteur`**. Le moteur ne connaît ni l'écran ni
le téléphone. Seul `App.tsx` ouvre les écrans ; un écran n'en importe jamais un autre. ESLint bloque ces erreurs.
Conventions de Vite et de Preact : `src/`, `public/`, un fichier de composant commence par une majuscule, les autres par une
minuscule.

Dans `app/` (ce bloc est vérifié par `tests/architecture.test.ts` : un fichier ajouté, retiré ou déplacé se note ici).

```arborescence
src/                                  L'app
  moteur/                             Les règles, sans affichage, testées seules
    ajustements.ts                    Matériel absent, bilan, rattrapage, allègement
    bibliotheque.ts                   Chercher un exercice, sa règle selon la semaine
    calendrier.ts                     Placement des séances dans la semaine : jours de salle, règles de repos, séance décalée
    charges.ts                        Charges possibles, pas, arrondis, approche, dropset
    duree.ts                          Durée estimée d'une séance
    echauffement.ts                   Les 2 échauffements
    essai.ts                          Semaine d'essai : quand elle est possible, ce qu'elle garde et ce qu'elle efface
    etat.ts                           Les données d'Yléna : leur forme, une app vierge, l'état d'un exercice, les séances faites
    exercices.ts                      Les 79 exercices, un par ligne
    film.ts                           L'enchaînement d'une séance, étape par étape : échauffement, séries, repos, questions, fin
    focus.ts                          Focus du jour : insister sur une zone sans casser les règles de repos
    materiel.ts                       Haltères, disques, barres, machines
    notes.ts                          Le poids et les notes
    placement.ts                      Le jour de chaque séance de la semaine, replacé quand l'ordre change
    plan.ts                           La semaine telle qu'elle s'affiche : séances faites, prévues, manquées ; biche et citation du jour
    preparation.ts                    Préparer une séance (charges, séries) et l'enregistrer quand elle est finie
    prevision.ts                      Les jours de salle des 4 prochaines semaines
    programme.ts                      Les séances prévues, semaine par semaine
    progression.ts                    Séance test, hausses, baisses, plateaux
    recap.ts                          « Mon corps » : muscles travaillés
    reglages.ts                       Ce que changent les réglages et la fiche d'un exercice
    remplacement.ts                   « Remplacer » un exercice : quelles raisons, quel remplaçant, quels exercices sont indisponibles
    rythme.ts                         Semaines faites, reprise, palier de la biche
    seanceEnPlus.ts                   Séance en plus : les exercices de la partie choisie, pris dans les séances de la semaine
    seances.ts                        Ce qu'est une séance : types, noms, réserve
    semaine.ts                        La semaine en cours : formule, critères, semaine légère
    textesCharges.ts                  « 22,5 kg (barre + 1,25 kg de chaque côté) »
  stockage/                           Ce qui est gardé dans le téléphone
    donnees.ts                        Les données enregistrées : version, migrations, exporter, importer
    magasin.ts                        Lire et écrire dans le téléphone (IndexedDB)
    soucis.ts                         Soucis signalés pendant l'essai
    souvenirs.ts                      Petits souvenirs du téléphone, hors sauvegarde
    verification.ts                   Refuse les données abîmées, avant qu'elles n'entrent dans l'app
  ui/                                 L'affichage
    App.tsx                           Navigation entre les écrans
    BoutonSouci.tsx                   Pendant la semaine d'essai : « Signaler un souci », avec une capture de l'écran pour Mewen
    CourbePoids.tsx                   La courbe du poids (12 dernières mesures)
    capture.ts                        Photo de l'écran pour « Signaler un souci »
    chrono.tsx                        Les chronos
    composants.tsx                    Les morceaux d'écran partagés : boutons, cartes, feuilles, onglets
    contexte.ts                       Ce que l'app met à disposition de tous les écrans : données, date, navigation
    couleurs.ts                       Couleurs des muscles sur les silhouettes
    dates.ts                          Les dates en toutes lettres
    ecranAllume.ts                    L'écran reste allumé pendant la séance (Wake Lock)
    icones.tsx                        Les icônes dessinées des maquettes
    images.tsx                        Biche, dessins, silhouettes
    main.tsx                          Point d'entrée
    partage.ts                        Partager un fichier
    saisie.ts                         Lire un poids tapé au clavier
    silhouettes.ts                    Tracés faits par outils/silhouettes.py : ne pas modifier à la main
    style.css                         Couleurs, polices, règles communes
    textes.ts                         Textes courts communs aux écrans : noms, durées, répétitions
    useAujourdhui.ts                  La date du jour, toujours à jour
    useDonnees.ts                     Données lues au démarrage, enregistrées à chaque changement
    vite-env.d.ts                     Types de Vite
    donnees/                          Textes longs
      citations.ts                    Les 175 citations
      details.ts                      Textes du bouton « i »
    ecrans/                           Un fichier par écran
      BicheEcran.tsx                  Ma biche : son palier, ses semaines
      Bilan.tsx                       Le questionnaire de bilan de la semaine 13
      Corps.tsx                       Mon corps : récap de la semaine sur la silhouette
      EnPlus.tsx                      Choisir une séance en plus
      Exercices.tsx                   Exercices : les siens en premier, puis la bibliothèque, puis « Indisponibles »
      FicheExo.tsx                    La fiche d'un exercice
      FinEssai.tsx                    Le jour du vrai départ : l'essai est effacé, les réglages de la salle restent
      FocusDuJour.tsx                 Focus du jour : insister sur une zone
      Note.tsx                        Écrire, modifier ou supprimer une note
      Notes.tsx                       Notes : poids et courbe, liste des notes
      Oups.tsx                        Données illisibles : rien n'est effacé, on peut importer une copie
      accueil/                        L'accueil selon le jour
        Accueil.tsx                   Choisit l'accueil du jour
        AvantDepart.tsx               Avant le premier jour : la date de départ, et la semaine d'essai
        JourDeRepos.tsx               Accueil un jour de repos, ou quand la séance est faite
        JourDeSeance.tsx              Accueil un jour de séance
        ProgrammeFini.tsx             Après la semaine 25
        Questions.tsx                 Les questions posées à l'ouverture : séance manquée, semaine légère
        Rappels.tsx                   Les petites cartes du haut : bilan de la semaine 13, copie du dimanche
        SemaineEnBref.tsx             Les 7 jours de la semaine : séance faite, aujourd'hui, prévue
        morceaux.tsx                  Ce que plusieurs accueils partagent
      calendrier/                     Calendrier et séances d'un jour
        Calendrier.tsx                Calendrier : le mois, puis les séances de la semaine
        Mois.tsx                      Le mois : séances faites (à toucher pour les relire), prévues, et la semaine du programme
        SeancePassee.tsx              Séances passées d’un jour
        SeancePrevue.tsx              Séance à venir : ce qui est prévu, et « La faire maintenant »
        Semaine.tsx                   Les séances de la semaine en cours : faites, prévues, sautées, en plus
      reglages/                       Une carte par sujet
        EssaiEnCours.tsx              Pendant la semaine d'essai : l'arrêter à la main
        FeuilleDate.tsx               Changer la date de départ du programme
        JoursEtSeances.tsx            Mes jours de salle, et 3 ou 4 séances dès la semaine 14
        MaSalle.tsx                   Date de départ, haltères, plus petit disque, matériel
        MesHalteres.tsx               Mes haltères : les poids qui existent dans la salle
        MonMateriel.tsx               Mon matériel : barres et machines
        Reglages.tsx                  Réglages : une carte par sujet
        Sauvegarde.tsx                Exporter et importer : toujours les vraies données, même pendant la semaine d'essai
        SoucisSignales.tsx            Soucis signalés pendant l'essai : les envoyer à Mewen, puis les effacer
        ToutEffacer.tsx               Tout effacer et repartir de zéro, avec 2 confirmations
        carte.ts                      Chaque carte des réglages demande à l'écran de montrer une feuille par-dessus (`null` la ferme)
      seance/                         Une séance, un fichier par étape
        Approche.tsx                  Série d'approche : plus légère, non comptée
        Avis.tsx                      « Et chaque exo ? » : un avis par exercice, facultatif au cycle 1
        Dropset.tsx                   Dropset : sans pause, charge plus légère, une seule fois
        Echauffement.tsx              Une étape de l'échauffement guidé, avec ou sans chrono
        EcranSeance.tsx               La séance : le petit film, étape par étape
        EssaiTraction.tsx             Essai de traction sans aide (cycle 2) : rien à noter
        EtapeChronometree.tsx         Une étape avec ou sans chrono
        FeuilleInfos.tsx              Le bouton « i » : la fiche complète de l'exercice, sans quitter la séance
        FeuilleRemplacer.tsx          « Remplacer » : la raison, puis l'app choisit l'exercice ; sans remplaçant, on peut le passer
        Fin.tsx                       Fin de la séance : durée, « Comment c'était ? »
        Finisher.tsx                  « Dernier effort ! 7 min » : le finisher bras des semaines 3 à 8, qu'on peut passer
        Gene.tsx                      Après une planche : « une gêne au bas-ventre ? » (décide du roll-out)
        Muscles.tsx                   Dernier écran : les muscles travaillés aujourd'hui
        Question.tsx                  Séance test et montée : « Tu aurais pu en faire combien de plus ? »
        Repos.tsx                     Le repos entre deux séries
        Serie.tsx                     Une série : dessin, charge, répétitions, consignes, « Remplacer » et « i »
        morceaux.tsx                  Ce que toutes les étapes d'une séance partagent
tests/                                Les règles (vitest)
  architecture.test.ts                Ce bloc est le vrai, et chaque fichier dit son rôle
  actions.test.ts                     Règles des boutons : séance en plus, focus, remplacer, matériel, réglages, séance manquée, notes
  aides.ts                            Aides des tests de charges : exercices types, séries faites d'un coup
  app.test.ts                         Règles reliées : préparer, terminer, critères, formule, « Mon corps »
  articulation.test.ts                Chaque exercice de la bibliothèque a son dessin, son nom et ses consignes
  audit-charges.ts                    Rejoue tout le programme avec 4 profils de réponses et relève les charges
  bout-en-bout.test.ts                40 semaines réelles simulées
  calendrier.test.ts                  Règles de repos et jours des séances
  charges-app.test.ts                 Garde-fous des charges sur les 25 semaines
  charges.test.ts                     Charges possibles, pas, arrondis, textes
  details.test.ts                     Textes du bouton « i »
  film.test.ts                        L'enchaînement d'une séance, du premier écran au dernier
  jambes.test.ts                      Leg extension et mollets : ajoutés de temps en temps, rien d'autre ne bouge
  passer.test.ts                      « Passer » un exercice en secondes : jamais bloquée, jamais compté comme fait
  prevision.test.ts                   Jours prévus : jamais contraires aux règles, ils s'adaptent (500 personnes simulées)
  programme.test.ts                   Séances et volumes de chaque semaine
  progression.test.ts                 Séance test, hausses, baisses, plateaux
  reel.ts                             Vérifie à part qu'une charge existe vraiment dans la salle
  repos.test.ts                       Temps de repos : 1 min 30 ou 1 min selon le muscle
  rythme.test.ts                      Semaines faites, biche, reprise
  scenarios.ts                        Données de départ communes à tous les tests (jour 1, semaine 13, 12 mois…)
  seance-en-plus.test.ts              La séance en plus suit les règles de la semaine
  simulation.test.ts                  12 mois simulés, exercice par exercice
  stockage.test.ts                    Versions, migrations, exporter, importer, données abîmées
e2e/                                  Les parcours de VALIDATION.md (Playwright)
  app-installee.spec.ts               L'app installée : sans réseau, mise à jour, écran allumé
  demarrer.spec.ts                    Premier lancement et semaine d'essai
  dessins.spec.ts                     Les 95 dessins : aucune erreur, rien hors cadre ni dans le sol
  donnees-1.0.0.json                  Données écrites par la version 1.0.0 : chaque nouvelle version doit les garder
  donnees.spec.ts                     Exporter, importer, tout effacer, données abîmées
  ecrans.ts                           Liste des écrans à vérifier
  exercices-notes-reglages.spec.ts    Exercices, notes, réglages
  outils.ts                           Gestes communs aux parcours : ouvrir, fermer, changer de jour
  seance.spec.ts                      Faire une séance, du début à la fin
  semaine.spec.ts                     La semaine : calendrier, séance manquée, bilan, focus, séance en plus
  tailles.spec.ts                     Tous les écrans, sur plusieurs tailles de téléphone
captures/                             Captures comparées, dans WebKit (références dans references/)
  preparer.ts                         Écrit les données des captures
  webkit.py                           Photographie et compare dans WebKit
scripts/                              Construction et relevés
  apercu.ts                           npm run apercu : les charges montent sur 25 semaines
  bilan-charges.ts                    npm run bilan-charges : le relevé de l'audit des charges
  copier-dessins.mjs                  Copie illustrations/ dans l'app
  service-worker.mjs                  Écrit le service worker après la construction
  sw-modele.js                        Modèle du service worker (hors connexion)
```

Autour :

| Où | Rôle |
| --- | --- |
| `app/*.config.*`, `tsconfig.json` | Vite, Playwright, ESLint, TypeScript. |
| `app/public/` | Biche, icônes, manifest ; dessins copiés à la construction. |
| `illustrations/` | Les 95 dessins. |
| `outils/` | Ce qui fabrique les images de la biche, l'icône et les silhouettes. |
| `.github/workflows/` | Tests à chaque envoi (`tests.yml`) ; mise en ligne à la main (`pages.yml`). |
| `maquettes/` | Référence visuelle des écrans. |

### Ce qui n'existe qu'à un seul endroit

- Noms des séances : `moteur/seances.ts`. Séances d'une semaine : `seancesFaites()` dans `moteur/etat.ts`.
- État d'un exercice jamais fait : `etatDe()` dans `moteur/etat.ts`. Un poids tapé au clavier : `ui/saisie.ts`.
- Version des données et migrations : `stockage/donnees.ts`. Forme acceptée : `stockage/verification.ts`.
- Séance allégée et réserve d'une semaine : `moteur/programme.ts` ; la séance en plus les reprend, sans les recalculer.
- Numéro de version : `package.json`, affiché en bas des Réglages.
- Règles d'enchaînement des séances : `moteur/calendrier.ts` ; ce qui est fait et replacé : `moteur/placement.ts`.
- Temps de repos : `reposDe()` dans `moteur/bibliotheque.ts`, selon le muscle (90 s ou 60 s) ; superset : le plus long des deux.
- Les 3 consignes d'un exercice : son dessin (`illustrations/`). Le texte « i » : `ui/donnees/details.ts`.

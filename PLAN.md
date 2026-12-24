# Biche InShape — plan complet

Plan validé (fiche « LIRE EN PREMIER », section 6). État vérifié dans le code le 22/12, pas de mémoire.
Les demandes faites ensuite (79 exercices, 95 dessins, repos, calendrier…) sont dans `MODIFICATIONS.md`.
Légende : ✅ faite · 🟡 partielle · ⬜ à faire.

## Étape 0 — Dessins des exercices ✅

- ✅ 92 dessins animés (76 exercices, 2 versions lestées, 14 échauffements) dans `illustrations/`.
- ✅ Contrôles automatiques : `app/e2e/dessins.spec.ts` (92 dessins, 41 instants, aucune erreur, rien dans le sol).
- ✅ Noms et consignes identiques au cahier des charges (onglet Consignes, tableaux d'échauffement) :
  vérifié par `app/tests/articulation.test.ts`.

## Étape 1 — Moteur de règles (TypeScript pur, `app/src/moteur/`) ✅

- ✅ 1.1 Matériel et charges réelles (`materiel.ts`, `charges.ts`, `textesCharges.ts`) : Mes haltères, Mon plus petit
  disque, Mon matériel, calculs en grammes, pas, arrondis, garde-fou, approche, dropset, textes.
- ✅ 1.2 Progression (`progression.ts`) : séance test, progression double, 3 cas de hausse, montée série par série,
  « trop dur », plateau, tractions, gainages, séances allégées, « Je n'ai pas plus fin ».
- ✅ 1.3 Bibliothèque des 76 exercices (`bibliotheque.ts`).
- ✅ 1.4 Programme des 25 semaines, formules 3 et 4 (`programme.ts`) : blocs, semaine 13, critères, bilan, récap,
  matériel absent, échauffements, séries d'approche.
- ✅ 1.5 Rythme libre (`rythme.ts`) : semaines faites, semaine refaite, reprise, biche, citations.
- ✅ 1.6 Calendrier (`calendrier.ts`) : règles de repos, séance manquée.
- ✅ 1.7 App reliée (`etat.ts`, `semaine.ts`, `preparation.ts`, `recap.ts`) : préparer et terminer une séance, journal, critères, récap, Mon corps, formule, matériel.
- ✅ 1.8 Séance en plus : Yléna choisit une partie du corps, l'app génère une séance adaptée à ses charges ; elle compte
  dans le récap et comme séance de la semaine.
- ✅ 1.9 Focus du jour : 1 ou 2 exercices ajoutés ou remplacés, durée gardée (règle fessiers de l'onglet Zone fessiers).
- ✅ 1.10 « Remplacer » pendant la séance (machine prise), « Pas disponible dans ma salle » (3 premières fois dans
  « Remplacer », puis lien discret), « Elle existe finalement » (`remplacement.ts`).
- ✅ 1.11 Badge « séance ajustée » : chaque changement expliqué (récap, bilan, allègement, focus, remplacement).
- ✅ 1.12 Actions de l'app encore à relier : correction de charge depuis la fiche, « Je n'ai pas ce disque »,
  « Je n'ai pas plus fin », réponse au questionnaire de la semaine 13, semaine légère acceptée, réponse « gêne au
  bas-ventre », jours de salle, séance manquée (décaler oui / non), palier de la biche et citation (`reglages.ts`, `plan.ts`).
- ✅ 1.13 Après la semaine 25 : plus de séance du programme, l'historique reste, la séance en plus reste possible.
- ✅ 1.14 Notes : poids corporel (avec courbe), notes libres.

## Étape 2 — Stockage local ✅

- ✅ Sauvegarde dans le téléphone : IndexedDB, repli localStorage (`app/src/stockage/magasin.ts`). L'enregistrement après
  chaque action est branché par les écrans (étape 3).
- ✅ Stockage persistant demandé à iOS (`demanderStockagePersistant`).
- ✅ Numéro de version des données et migrations (`app/src/stockage/donnees.ts`, version 1 ; version 0 = forme d'avant le 22/12).
- ✅ Exporter (fichier `biche-inshape-sauvegarde-AAAA-MM-JJ.json`) et Importer (fichier vérifié avant tout remplacement).
- ✅ Rappel discret chaque dimanche (`rappelSauvegarde`), date de la dernière copie retenue.
- ✅ Tests : 3 semaines de fausses données relues après migration, export puis import identiques, IndexedDB simulé.

## Étape 3 — Écrans ✅

D'après les maquettes, en 375 × 667, polices Fredoka et Nunito embarquées, palette du cahier des charges, pas de rose.
Code : `app/src/ui/` (Vite + Preact). Lancer : `npm run dev` ; construire : `npm run build`.

- ✅ Accueil jour de séance (Main), accueil jour de repos (AccueilRepos), questionnaire de la semaine 13 (Bilan),
  avant le départ, fin du programme, rappel de sauvegarde du dimanche, semaine légère proposée, badge « séance ajustée ».
- ✅ Séance, le petit film : échauffement guidé, séries d'approche, exercice (Seance), séance test (SeanceTest),
  repos (Repos), exercices chronométrés avec « Prête ? 3, 2, 1 » (Chrono, ChangeCote), « Dernier effort ! 7 min »,
  dropset, essai de traction, fin et ressenti (Fin), avis par exercice (AvisExos), muscles travaillés (FinMuscles),
  « Remplacer », « Je n'ai pas ce disque », « Je n'ai pas d'élastique plus fin », arrêter la séance.
- ✅ Calendrier (avec le numéro de la semaine du programme), séance passée (SeancePassee), séance prévue,
  séance manquée (SeanceManquee).
- ✅ Mon corps (Corps), Focus du jour (Focus).
- ✅ Ma biche (Biche) : paliers atteints, « ? » ensuite, biche éveillée ou endormie.
- ✅ Exercices (bibliothèque, recherche, zones), fiche exercice (FicheExo) avec charge modifiable,
  « Pas disponible dans ma salle », « Indisponibles », « Elle existe finalement ».
- ✅ Notes (poids et courbe, notes libres).
- ✅ Réglages : jours de salle, séances dès la semaine 14, Mes haltères, Mon plus petit disque, **Mon matériel**
  (absent de la maquette), date de départ, sauvegarde (Exporter, Importer).
- ✅ Séance en plus (choix de la partie du corps).
- ✅ Dessins animés intégrés (zone 343 × 236, fond #DCEEFB, coins 28) ; silhouettes « Mon corps » en blond
  (`outils/silhouettes.py`).
- ✅ Images de la biche : 25 éveillées, 25 endormies (`outils/biche.py` → `app/public/biche/`).
- ✅ Les 175 citations (onglet Citations).
- ✅ Sauvegarde automatique après chaque action ; séance en cours retrouvée si l'app se ferme.
- ✅ Tests : film de la séance et calculs des écrans (`tests/film.test.ts`) ; parcours complet dans le navigateur
  (`e2e/seance.spec.ts`) et captures (`captures/`).

## Étape 4 — Web app hors ligne ✅

- ✅ Manifest, icône (maquette Icone, `outils/icone.py`), plein écran, mode clair forcé ; en paysage, un écran demande
  de tourner le téléphone (l'iPhone ignore le verrouillage du manifest).
- ✅ Service worker (`scripts/service-worker.mjs`) : tout fonctionne sans réseau ; une nouvelle version s'installe
  seule et sert dès la prochaine ouverture. Testé : app chargée une fois, puis ouverte sans réseau.
- ✅ Écran allumé pendant la séance (Wake Lock, repris au retour dans l'app).
- ✅ Configuration de l'hébergement (GitHub Pages) dans `.github/workflows/pages.yml`, lancée à la main.
  Accord de Mewen le 23/12.

## Étape 5 — Tests d'affichage ✅

- ✅ Captures de 36 écrans dans WebKit (WebKitGTK, le moteur de Safari) en 375 × 667, comparées à 69 captures de
  référence (`app/captures/`). Contrôles : pas d'erreur JavaScript, rien ne dépasse.
- ✅ Cas extrêmes : nom d'exercice le plus long, charges à virgule (2 × 22,5 kg ; barre + 21,25 kg de chaque côté),
  chrono à 10:00, jour 1 sans données, 12 mois de données, plusieurs semaines sans séance (reprise), les 50 images
  de la biche, texte agrandi (125 % et 150 %).
- ✅ Deuxième taille : grand iPhone (430 × 932).
- ✅ Parcours complets d'une séance dans le navigateur (chronos accélérés) ; app hors connexion.

## Étape 6 — Semaine d'essai ✅ (partie codée)

- ✅ Mode « semaine d'essai » (avant le vrai départ) : ses données sont rangées à part et effacées au vrai départ
  (ou avec « Arrêter l'essai ») ; elles ne comptent pas dans le programme. Les réglages de la salle sont gardés.
- ✅ Bouton discret « Signaler un souci » pendant l'essai : capture de l'écran, petit mot, détails ; Réglages →
  « Envoyer à Mewen » crée une page HTML avec toutes les captures. Testé dans Chromium et WebKit.
- ⬜ La semaine d'essai réelle avec Yléna : à faire par Mewen et Yléna (ne peut pas être testée ici).

## Étape 7 — Validation et rangement ✅

- ✅ 43 parcours listés et testés un par un (`VALIDATION.md`, `app/e2e/`) ; bloquants et gênants corrigés.
- ✅ Code rangé (`ARCHITECTURE.md`), linter et formateur, GitHub Actions à chaque envoi.
- ✅ Fusion dans `main` et mise en ligne : accord de Mewen le 23/12.
- ⬜ Essai sur le téléphone de Mewen.

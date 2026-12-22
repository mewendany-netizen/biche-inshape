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
| `illustrations/` | Les 92 dessins. `outils/` : scripts qui fabriquent les images. `maquettes/` : référence visuelle. |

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

## 2. Structure cible

Trois parties, qui dépendent toujours dans le même sens : **`ui` → `stockage` → `moteur`**. Le moteur ne connaît ni l'écran ni
le téléphone. Un écran n'importe jamais un autre écran. Conventions de Vite et de Preact : `src/`, `public/`, un composant par
nom de fichier en majuscule, le reste en minuscule.

```
app/
  index.html, vite.config.ts, playwright.config.ts, tsconfig.json, eslint.config.js
  public/              biche, icônes, manifest (dessins copiés à la construction)
  scripts/             construction (dessins, service worker) et aperçus des charges
  src/
    moteur/            les règles, sans affichage, testées seules
      materiel.ts        haltères, disques, barres, machines
      charges.ts         charges possibles, pas, arrondis
      textesCharges.ts   « 22,5 kg (barre + 1,25 kg de chaque côté) »
      bibliotheque.ts    les 76 exercices
      progression.ts     séance test, hausses, baisses, plateaux
      seances.ts         ce qu'est une séance (types, noms, réserve)
      programme.ts       les séances prévues, semaine par semaine
      ajustements.ts     matériel absent, bilan, rattrapage, allègement
      echauffement.ts    les 2 échauffements
      rythme.ts          semaines faites, reprise, palier de la biche
      calendrier.ts      règles de repos, placement des séances
      etat.ts            les données d'Yléna (forme, état vierge, journal)
      semaine.ts         la semaine en cours : formule, critères, semaine légère, bilan
      plan.ts            séances de la semaine : faites, prévues, manquées ; biche et citation du jour
      preparation.ts     préparer une séance, l'enregistrer
      film.ts            l'enchaînement d'une séance, étape par étape
      seanceEnPlus.ts, focus.ts, remplacement.ts
      duree.ts           durée estimée d'une séance
      recap.ts           « Mon corps » : muscles travaillés
      reglages.ts        matériel, jours, date, charge corrigée
      notes.ts           poids et notes
      essai.ts           semaine d'essai
    stockage/          le téléphone
      magasin.ts         IndexedDB
      donnees.ts         versions, migrations, exporter, importer
      verification.ts    refuse les données abîmées
      souvenirs.ts       petits souvenirs d'affichage, séance en cours (localStorage)
      soucis.ts          soucis signalés pendant l'essai
    ui/
      main.tsx, App.tsx, contexte.ts, style.css
      composants.tsx, icones.tsx, chrono.tsx, images.tsx, silhouettes.ts
      dates.ts, textes.ts, couleurs.ts, saisie.ts
      ecranAllume.ts, partage.ts
      donnees/           citations, textes du « i »
      ecrans/            un fichier par écran
        seance/            les étapes d'une séance, un fichier par étape
        reglages/          Réglages, Mes haltères, Mon matériel
  tests/               règles (vitest)
  e2e/                 parcours (Playwright), un test par ligne de VALIDATION.md
  captures/            captures d'écran comparées, dans WebKit
illustrations/         les 92 dessins      outils/      ce qui fabrique les images
maquettes/             référence visuelle
```

### Ce qui n'existe qu'à un seul endroit

- Noms des séances : `moteur/seances.ts`. Séances d'une semaine : `seancesFaites()` dans `moteur/etat.ts`.
- État d'un exercice jamais fait : `etatDe()` dans `moteur/etat.ts`. Un poids tapé au clavier : `ui/saisie.ts`.
- Version des données et migrations : `stockage/donnees.ts`. Forme acceptée : `stockage/verification.ts`.

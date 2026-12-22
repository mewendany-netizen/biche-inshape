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

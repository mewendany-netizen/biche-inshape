# Biche InShape

L'app de musculation d'Yléna, avec sa biche. Une web app installée sur l'écran d'accueil de l'iPhone, qui marche sans
réseau ; les données restent dans le téléphone.

## Lancer l'app

Il faut [Node.js](https://nodejs.org) 22.

```
cd app
npm ci              # installe
npm run dev         # ouvre l'app sur l'ordinateur
```

## Tout vérifier

```
cd app
npm run lint                                     # style du code
npm run check                                    # types et tests des règles
npx playwright install chromium                  # une seule fois
npm run build && npm run e2e                     # tous les parcours, dans un vrai navigateur
```

GitHub relance ces tests à chaque envoi (`.github/workflows/tests.yml`), dans Chromium et dans WebKit (Safari).

## Où est quoi

- `app/` : l'app (voir `app/README.md`). `illustrations/` : les 95 dessins animés. `outils/` : ce qui fabrique les images.
- `maquettes/` : la référence visuelle des écrans.
- `ARCHITECTURE.md` : comment le code est rangé.
- `MODIFICATIONS.md` : chaque demande de Mewen, ses conséquences et ses tests.
- `VALIDATION.md` : les parcours testés et les problèmes trouvés. `PLAN.md`, `SUIVI.md` : le plan et le journal.

# Biche InShape — validation

« Fini » veut dire : chaque parcours ci-dessous est OK, prouvé par un test automatique dans un vrai navigateur.
Statuts : non testé · OK · KO. Un test par parcours, dans `app/e2e/` (le numéro est dans le nom du test).

## Parcours

| N° | Action | Résultat attendu | Statut |
| --- | --- | --- | --- |
| **Démarrer** | | | |
| P01 | Ouvrir l'app pour la première fois | App vierge, « Le programme commence lundi », aucune séance, biche au palier 1 | OK |
| P02 | Changer la date de départ, y compris un autre jour que lundi | L'accueil suit la date ; aucune séance « manquée » avant le départ ; date vide ou absurde refusée | OK |
| P03 | Faire une semaine d'essai (n'importe quel jour) | Séance proposée, rien de « manqué » avant le début de l'essai ; tout s'efface au vrai départ, réglages gardés | OK |
| P04 | Signaler un souci pendant l'essai, l'envoyer | Capture et mot gardés, page HTML créée, effaçable | OK |
| **Faire une séance** | | | |
| P05 | Faire la première séance en entier (séance test) | Échauffement, séries, « combien de plus ? », repos, ressenti, avis, muscles ; enregistrée une seule fois | OK |
| P06 | Faire une séance avec approche, superset, planche, finisher, dropset | Va jusqu'au bout, toutes les séries comptées, question « gêne » posée | OK |
| P07 | Repos : attendre, pause, passer | Passe tout seul à zéro ; la pause arrête le temps ; reste juste si le téléphone dort | OK |
| P08 | Exercice en secondes, un côté puis l'autre | 3, 2, 1, côté droit, change de côté, côté gauche, suite toute seule | OK |
| P44 | « Passer » un exercice ou un échauffement en secondes, à n'importe quel moment du chrono (demande du 23/12) | La suite arrive tout de suite, sans repos ; la série n'est pas comptée comme faite, l'exercice ne devient pas plus dur | OK |
| P09 | Arrêter la séance (avant, pendant, pendant un chrono) | Confirmation aussitôt ; ce qui est fait est gardé ; rien de fait = pas comptée | OK |
| P10 | Fermer l'app en pleine séance, la rouvrir | Même jour : reprise au même endroit ; autre jour : ce qui est fait est enregistré une fois | OK |
| P11 | Remplacer un exercice (prise, mal, pas disponible) | Un autre exercice, mêmes séries ; « pas disponible » = plus jamais proposé | OK |
| P12 | Ouvrir le « i » pendant la séance | Positions, consignes, texte, séries, repos | OK |
| P13 | « Je n'ai pas ce disque », « Je n'ai pas d'élastique plus fin » | La charge change tout de suite pour une charge possible | OK |
| P14 | Passer le finisher | La séance continue, les séries passées ne sont pas comptées | OK |
| **Ma semaine** | | | |
| P15 | Jour de repos : voir la prochaine séance, la faire maintenant | Séance démarrée, avec un avertissement si jour déconseillé | OK |
| P16 | Séance manquée : Oui, Non | Oui = décalée ; Non = sautée ; la question ne revient pas | OK |
| P17 | Calendrier : mois, séance passée, séance prévue | Toutes les séances faites sont consultables, même deux le même jour | OK |
| P45 | Calendrier : les 4 prochaines semaines (demande du 24/12) | Jours prévus en pointillés, toujours conformes aux règles ; ils bougent si les jours de salle, l'ordre ou la formule changent | OK |
| P46 | Abduction au pendule (demande du 24/12) | Une jambe après l'autre, dans « Mes exercices » et dans les séances ; l'abduction machine reste dans la bibliothèque | OK |
| P47 | Leg extension, mollets et leg curl, de temps en temps (demande du 24/12) | Dernier exercice de certaines séances Fessiers, avec dessin et « i » ; tout le reste identique ; pas disponible : on le passe et il ne revient plus | OK |
| P48 | Avoir mal pendant un exercice (demande du 24/12) | Le « i », la fiche et « Remplacer » disent d'arrêter, de remplacer, et de consulter si la douleur persiste | OK |
| P49 | 3 semaines de suite : séances faites, arrêtée, manquée puis décalée, app fermée en pleine séance (24/12) | Rien de perdu ni en double, le RDL progresse, la biche et la semaine suivent | OK |
| P18 | Séance en plus | Séance de la zone choisie, comptée dans la semaine | OK |
| P19 | Focus du jour | Séance changée comme annoncé, visible aussi dans le détail de la séance | OK |
| P20 | Ma biche | Palier du jour, paliers atteints visibles, la suite cachée | OK |
| P21 | Bilan de la semaine 13 | 1 ou 2 zones, réponse gardée, question qui disparaît | OK |
| P22 | Semaine légère proposée après 3 séances dures : Oui, Non | La question ne revient pas ; Oui = semaine suivante allégée | OK |
| P23 | Fin du programme | « Mission accomplie », historique gardé, app utilisable | OK |
| P24 | Revenir après 5 semaines | Semaine de reprise allégée, aucun reproche | OK |
| P25 | Mon corps | Couleurs selon les séances faites | OK |
| P26 | Rappel du dimanche | Mène à l'export ; disparaît une fois vu | OK |
| **Exercices** | | | |
| P27 | Chercher, filtrer par zone | Bons résultats, avec ou sans accents ; message si rien | OK |
| P28 | Fiche : lire, monter et baisser la charge | Charge possible, gardée | OK |
| P29 | « Pas disponible dans ma salle », puis « Elle existe finalement » | Exercice retiré partout, puis revenu | OK |
| **Notes** | | | |
| P30 | Ajouter un poids | Affiché et gardé ; vide, lettres ou poids absurde refusés | OK |
| P31 | Ajouter, modifier, supprimer une note | Gardée ; vide refusée ; suppression confirmée | OK |
| **Réglages** | | | |
| P32 | Changer les jours de salle (même aucun) | Les séances suivent ; l'app marche encore sans aucun jour | OK |
| P33 | Choisir 3 ou 4 séances | Gardé, effet le lundi suivant | OK |
| P34 | Mes haltères | Poids ajouté ou retiré ; mauvaise saisie refusée ; au moins un poids reste | OK |
| P35 | Mon plus petit disque, Mon matériel | Gardé, charges recalculées ; mauvaise saisie refusée | OK |
| **Mes données** | | | |
| P36 | Exporter, importer sur un autre téléphone | Données identiques | OK |
| P37 | Importer un mauvais fichier (vide, texte, abîmé, version future) | Refusé avec un message, rien ne change | OK |
| P38 | Tout effacer | 2 confirmations, app identique au premier jour | OK |
| P39 | Données abîmées dans le téléphone (données, essai, séance en cours) | Jamais d'écran blanc ; ce qui est sain est gardé ; import possible | OK |
| P40 | Le téléphone refuse d'enregistrer | Message visible, l'app continue | OK |
| **App installée** | | | |
| P41 | Ouvrir sans réseau | Tout marche, dessins compris | OK |
| P42 | Une nouvelle version est mise en ligne | Elle sert à l'ouverture suivante, données gardées, jamais d'écran blanc | OK |
| P43 | Autres tailles de téléphone | Rien ne dépasse, bouton principal visible | OK |

Depuis le 25/12 : 49 parcours, 116 tests dans le navigateur, 251 tests des règles, tous OK.
Le 23/12 : 44 parcours, 100 tests, tous OK.
Statuts après corrections (22/12) : 43 parcours OK sur 43, 92 tests. Avant : 12 KO.

## Premier passage (22/12, avant toute correction)

Installation propre (clone neuf), en suivant `app/README.md` : `npm install`, `npm run check` (187 tests OK), `npm run build` OK.
Puis `npx playwright test --project=chromium` : **88 tests, 66 réussis, 22 échecs**. 12 parcours KO sur 43.
(Des échecs venus de mes tests eux-mêmes, pas de l'app, ont été corrigés dans les tests avant ce compte.)

## Problèmes trouvés

### Bloquants (plantage, perte de données, faille, parcours KO)

| N° | Parcours | Problème | État |
| --- | --- | --- | --- |
| B1 | P42 | Mise à jour : le téléphone peut mélanger l'ancienne page et les nouveaux fichiers. L'ancienne version reste, puis écran blanc possible sans réseau. | corrigé |
| B2 | P37 | Un fichier de sauvegarde abîmé est accepté : il remplace les bonnes données, puis écran blanc à chaque ouverture. | corrigé |
| B3 | P39 | Données de l'essai abîmées : les vraies données, saines, deviennent inaccessibles. | corrigé |
| B4 | P39 | Séance en cours abîmée ou venue d'une autre version : écran blanc à chaque ouverture. | corrigé |
| B5 | P22 | Semaine légère : après « Oui », la question revient aussitôt, sans fin. Seul « Non merci » en sort. | corrigé |
| B6 | P23 | Après la semaine 25, aucun bouton ne mène à la séance en plus, pourtant prévue (PLAN 1.13). | corrigé |
| B7 | P02, P03 | Départ ou essai commencé en milieu de semaine : l'app annonce « séance pas faite lundi » alors que rien n'avait commencé. | corrigé |

### Gênants (ça marche, mais mal)

| N° | Parcours | Problème | État |
| --- | --- | --- | --- |
| G1 | P09 | Pendant un chrono, la croix « Quitter » ne répond pas ; la question surgit après le chrono. | corrigé |
| G2 | P07 | Téléphone endormi pendant le repos : le chrono s'arrête et prend du retard. | corrigé |
| G3 | P07 | App fermée puis rouverte pendant le repos : le repos repart de zéro. | corrigé |
| G4 | P17 | Deux séances le même jour : le calendrier n'en montre qu'une ; deux séances en plus le même jour : la 2e est introuvable. | corrigé |
| G5 | P19 | Focus choisi : le détail de la séance montre encore l'ancienne séance. | corrigé |
| G6 | P04 | Envoi des soucis refusé par le téléphone : aucun message. | corrigé |
| G7 | P02 | Une date de départ absurde (an 2) est acceptée. | corrigé |
| G8 | — | README à la racine vide ; outils des tests navigateur pas expliqués : impossible de tout relancer en le suivant. | corrigé |
| G9 | — | 11 alertes de sécurité dans les outils de développement (aucune dans l'app livrée). | corrigé |
| G10 | P18 | Semaine 13 et semaine de reprise : la séance en plus n'était pas allégée comme les autres (en semaine 13, charges pleines ; réserve fausse dans les deux). Trouvé pendant le rangement. | corrigé |
| G11 | P18 | Séance en plus avec superset : la durée affichée comptait deux repos par paire au lieu d'un (jusqu'à 11 min de trop). Trouvé grâce à la question de Mewen, avant la mise en ligne. | corrigé |
| G12 | P16 | Une séance faite un autre jour que prévu (ou en plus) ne faisait pas bouger la suite : bras proposés deux jours de suite. | corrigé |
| G13 | P16 | Les règles ne regardaient pas la semaine d'avant : fessiers possibles le dimanche puis le lundi. | corrigé |
| G14 | P11 | Après « Passer cet exercice » : l'exercice suivant perdait ses séries d'approche, le finisher son écran, et l'essai de traction n'était pas proposé. Trouvé à la relecture du 24/12. | corrigé |
| G15 | P12, P28 | Semaines 1-2 : le « i » et la fiche annonçaient 8 à 12 répétitions pour le dos et les pecs, alors que la séance en demande 10 à 12. Et « 1 séries ». Trouvé à la relecture du 24/12. | corrigé |

### Cosmétiques (notés, pas corrigés)

- C1 : une note commencée puis quittée par « Retour » est perdue sans question.
- C2 : dans « Mon matériel », une saisie refusée (« abc ») revient à l'ancienne valeur sans dire pourquoi.
- C3 : double appui sur « Valider » (avis) : l'écran des muscles peut être sauté. La séance est bien enregistrée une seule fois.
- C4 : séance passée faite à la barre : si le poids de la barre est corrigé plus tard, le total affiché suit.
- C5 : une barre à 0 kg est acceptée dans « Mon matériel ».
- C6 : semaine d'essai, « Signaler un souci » : la toute première capture peut prendre quelques secondes dans Safari (0,2 s ensuite). Le bouton affiche « Capture… ».

## Dernière vérification (22/12, commit 2e2a518)

Deux copies neuves du dépôt, l'une après l'autre. Mêmes commandes, mêmes résultats les deux fois :

| Commande | Résultat |
| --- | --- |
| `npm ci` | 177 paquets installés, 0 faille |
| `npm run lint` | aucune erreur |
| `npm run check` | 194 tests réussis sur 194 |
| `npm run build` | construit |
| `npm run e2e` | 92 tests réussis sur 92 (Chromium) |

`npm run captures` : 69 captures sur 69 identiques aux références, 0 problème. Le même envoi est rejoué sur GitHub, avec en plus
les parcours dans WebKit (Safari).

Pas testé, faute d'un vrai iPhone : installation sur l'écran d'accueil, feuille de partage (Exporter, Envoyer), durée de vie des
données dans Safari, écran qui reste allumé, vraie mise à jour, confort pendant une vraie séance.

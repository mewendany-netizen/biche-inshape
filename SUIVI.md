# Suivi

## Étapes faites

- 09/12 — Étape 0 : 92 dessins, passe de correction finale.
- 09/12 — Étape 1.1 et 1.2 : charges et progression, 72 tests.
- 22/12 — Étape 1.3 à 1.7 : bibliothèque, programme, rythme libre, calendrier, app reliée ; 125 tests.
- 22/12 — Contrôle de l'existant : 125 tests verts, dessins contrôlés, options TypeScript plus strictes, maquettes copiées
  dans `maquettes/` pour référence.
- 22/12 — Étape 1 terminée (1.8 à 1.14) : séance en plus, focus du jour, « Remplacer »,
  matériel absent, badge « séance ajustée », réglages et réponses, plan de la semaine, séance manquée, biche, fin du
  programme, notes. 143 tests verts.
- 22/12 — Étape 2 terminée : stockage local (IndexedDB, repli localStorage), versions et migrations, Exporter /
  Importer, rappel du dimanche. 150 tests verts.
- 22/12 — Étape 3 terminée : tous les écrans des maquettes (Vite + Preact, `app/src/ui/`), Mon matériel, séance en
  plus, 50 images de la biche, silhouettes blondes, 175 citations. 165 tests verts ; une séance complète jouée dans
  le navigateur sans erreur, captures de 31 écrans relues.
- 22/12 — Étape 4 terminée : manifest, icône, service worker (testé hors connexion), écran allumé pendant la séance,
  mise en ligne GitHub Pages préparée mais pas activée.
- 22/12 — Étape 5 terminée : tests d'affichage dans WebKit, 65 captures de référence, cas extrêmes. Corrigé grâce à
  eux : titre d'exercice coupé lettre par lettre et bouton « Série terminée » caché avec le texte agrandi, chrono de
  repos trop grand, bouton « Focus du jour » qui dépassait.
- 22/12 — Étape 6 terminée (partie codée) : semaine d'essai (données à part, effacées au vrai départ, réglages de
  la salle gardés) et « Signaler un souci » avec capture d'écran ; page des soucis à envoyer à Mewen. 168 tests verts.
- 22/12 — Vérification des charges demandée par Mewen : audit du programme entier avec l'app complète
  (`app/tests/audit-charges.ts`, `charges-app.test.ts`, `npm run bilan-charges`) : 4 profils de réponses × 3 tailles
  de plus petit disque, 10 320 séances. 2 vrais problèmes trouvés et corrigés (voir Choix pris). 183 tests verts.
- 22/12 — Validation (branche `validation`) : 43 parcours écrits et testés dans un vrai navigateur. Premier passage : 22 tests
  ratés sur 88, 12 parcours KO. 7 bloquants et 10 gênants corrigés, chacun avec son test (détail : `VALIDATION.md`).
- 22/12 — Rangement : tout le code redécoupé (`ARCHITECTURE.md`), linter, formateur, GitHub Actions. 194 tests des règles,
  92 tests de parcours. Le calcul des charges réécrit a été comparé à l'ancien : 136 800 résultats identiques.
- 22/12 — Branche de travail `suite-app` (partie de `main` à jour). Plus aucune fusion dans `main` sans l'accord de Mewen.

- 23/12 — Avec l'accord de Mewen : `validation` fusionnée dans `main`, dépôt rendu public, app en ligne sur
  https://mewendany-netizen.github.io/biche-inshape/ (`.github/workflows/pages.yml`, lancé à la main).
  Avant : tout l'historique contrôlé, aucun mot de passe ni e-mail dedans.
- 24/12 — Relecture complète demandée par Mewen : `MODIFICATIONS.md`, cahier des charges et code comparés, G14 et G15 corrigés, consigne
  de douleur complétée, poids d'exemple des tests remplacés par des chiffres inventés, mise à jour 1.1.0 → 1.2.0 → 1.1.0 essayée
  pour de vrai (données et séance en cours gardées), parcours de 3 semaines ajouté (P49).
- 25/12 — Leg curl de temps en temps (S14) : 5 tests de cas limites ajoutés, 251 tests des règles, 116 parcours, 72 captures. Mise à jour
  1.1.0 → 1.2.0 essayée pour de vrai avec 5 semaines de séances et une charge de leg curl déjà réglée à la main, puis réseau coupé :
  tout est gardé. Fusion dans `main` et mise en ligne autorisées par Mewen.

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

- Écrans (étape 3), options les plus simples :
  - Premier lancement : le programme démarre le lundi qui vient (ou le jour même si c'est un lundi). Avant, l'accueil
    affiche « Le programme commence lundi » ; la date se change dans Réglages.
  - Couleurs de « Mon corps » : chaque muscle part de la couleur de sa priorité (fessiers rouge foncé ; bras, dos,
    ischios orange ; épaules, abdos, quadriceps jaune ; pecs vert clair), comme la maquette pour une semaine faite en
    entier. La couleur s'éclaircit si moins de 90 % des séries prévues de la semaine sont faites (2 crans sous 50 %,
    vert clair à 0), et fonce d'un cran au-delà de 130 % (séances en plus).
  - Message sous la légende : zone prioritaire à rattraper (+1 série la semaine prochaine), sinon « Pecs un peu moins
    travaillés · C'est prévu : ils montent au cycle 2 » au cycle 1, sinon « Tout est dans le plan ».
  - Durée affichée : chiffres du cahier des charges (Fessiers 45 / 50 / 70 min, 1 h au cycle 2 en 4 séances,
    1 h 15 en 3 ; Haut du corps 50 min puis 1 h 10 ; Tirage et Poussée 1 h 10 ; Bonus 50 min). Séance allégée :
    environ 60 %. Séance en plus : 8 min + 2 min 30 par série. La durée réelle est gardée dans le journal.
  - Séance test : la série à vide s'affiche « À vide » et n'est pas comptée dans « Série 1/2 ».
  - « Remplacer » propose : la machine est prise, j'ai mal, pas disponible dans ma salle (3 premières fois).
    Sans remplaçant possible : « Passer cet exercice ».
  - Arrêter une séance (croix) : confirmation ; ce qui est fait est gardé, le reste est passé. Si rien n'est fait,
    la séance n'est pas comptée.
  - Une séance en cours est gardée dans le téléphone. Rouverte le même jour, elle reprend ; un autre jour, ce qui
    était fait est enregistré tout seul.
  - Question du roll-out : « Pendant la planche, une gêne au bas-ventre ? » à la fin d'une séance avec planche.
    « Oui » : conseil de voir un médecin ou un kiné.
  - Essai de traction sans aide : un écran « 1 traction sans aide ? », rien à noter.
  - « Je n'ai pas d'élastique plus fin » : lien discret le jour où l'app propose un élastique plus fin, et case dans
    la fiche des tractions.
  - Focus du jour : seulement pour la séance prévue aujourd'hui, avant de la démarrer. Zones impossibles (règles de
    repos) grisées.
  - Fin de séance : « 1re séance de la semaine. Ta biche est fière. », puis « 2e séance… », etc.
  - Calendrier : une petite colonne « S1, S2… » donne la semaine du programme de chaque semaine réelle.
  - Fiche exercice, « i · Plus de détails » : positions de départ et d'arrivée, séries, répétitions, repos, muscles,
    sécurité, et le texte « i » de l'exercice (voir plus bas).
  - Mes haltères : poids courants proposés (0,5 à 30 kg) + « un autre poids » ; au moins un poids reste.
  - Mon matériel : barres (droite, EZ) et chaque machine de la bibliothèque (à crans / à disques, poids à vide,
    « Je ne sais pas »). La poulie est une seule machine.
  - Petits souvenirs d'affichage gardés à part (pas dans la sauvegarde) : focus du jour, semaine légère refusée, rappel
    du dimanche déjà vu, séance en cours.
  - Quand un écran est trop haut (texte agrandi, petit écran), la partie du milieu défile, avec un fondu en bas ;
    les boutons d'action et la barre d'onglets restent visibles. Pendant une série, le dessin rapetisse au besoin.

- Web app (étape 4) : une nouvelle version prend la place de l'ancienne dès qu'elle est téléchargée, sans recharger
  l'écran ouvert ; elle sert à la prochaine ouverture (une séance en cours n'est jamais coupée). Hébergement choisi :
  GitHub Pages (le dépôt y est déjà). Le fichier de mise en ligne se lance à la main seulement.

- Tests d'affichage (étape 5) : le WebKit de Playwright ne se télécharge pas ici (réseau fermé) ; les captures sont
  faites avec WebKitGTK (même moteur que Safari, version Linux). Le « texte agrandi » de l'iPhone est simulé comme
  le fait Safari (toute la page zoomée à 125 % et 150 %). Les dessins sont figés pendant les captures (`?fige`),
  pour pouvoir les comparer. À 150 %, le milieu de l'écran de série défile ; « Série terminée » reste visible.

- Semaine d'essai (étape 6) : proposée sur l'accueil tant que le programme n'a pas commencé. Ses séances sont
  placées à partir du jour où elle commence : rien n'est « manqué » avant (corrigé le 22/12). Au vrai départ, un écran
  « La semaine d'essai est finie » efface ses données d'un clic. Gardé : matériel, haltères, plus petit disque, jours
  de salle, exercices indisponibles, formule. Effacé : séances, charges, notes, poids.
- « Signaler un souci » : petit bouton jaune en haut de l'écran, seulement pendant l'essai. Chaque souci garde une
  capture (image), l'heure, l'écran, l'étape de la séance et la taille de l'écran. Les soucis restent après l'essai
  jusqu'à ce qu'Yléna les efface (Réglages). Envoi : une page HTML par la feuille de partage de l'iPhone.

- Charges (vérification du 22/12) :
  - Après « 0 ou 1 » pendant une montée série par série, si la 2e séance de retour a un ressenti « dur » (ou « trop
    dur »), le nouvel essai à la charge plus lourde attend une séance de plus (règle « jamais de hausse après dur »).
    Avant la correction, il arrivait quand même.
  - « Trop dur » deux fois de suite pendant une montée série par série : « baisser d'un pas » = revenir à l'ancienne
    charge pour toutes les séries (la montée s'arrête). Avant la correction, la charge descendait un pas sous
    l'ancienne charge (exemple : montée de 3 à 4 kg, puis retour à 2 kg).
  - Une semaine allégée (semaine 13, semaine légère) ne change pas la progression : une hausse décidée avant elle
    s'applique après, même si la séance allégée a été « dure ».
  - Textes « i » (réglages et erreurs fréquentes) : le cahier des charges ne les donnait pas. Rédigés le 22/12 à
    partir de sources écrites de coachs et d'organismes de formation (pas de vidéos : impossible à regarder ici),
    relus une fois en entier par Claude ; Mewen fait confiance et ne les a pas relus un par un. Doc : https://claude.ai/artifact/HxThc8sJKA55GpytzLvGXT. Dans l'app :
    `src/ui/donnees/details.ts`, affichés sous les consignes dans la feuille « i » de la séance et dans
    « i · Plus de détails » de la fiche exercice. Test : un texte par exercice, deux phrases au plus.
  - « Tout effacer et repartir de zéro » (demande de Mewen, 22/12) : en bas des Réglages, 2 confirmations. L'app
    redevient identique à un premier lancement (données, essai, soucis, séance en cours).
  - Correction : pendant la semaine d'essai, Exporter et Importer portaient sur les données de l'essai (effacées
    ensuite). Ils portent maintenant toujours sur les vraies données ; importer une copie arrête l'essai en cours.
  - Changement de téléphone : Exporter sur l'ancien, Importer sur le nouveau. Test : parcours P36 et P38
    (données identiques sur 4 autres tailles d'écran, sans débordement en largeur sur les Réglages).

- Validation (22/12) :
  - Un départ en milieu de semaine : les jours d'avant ne sont pas « manqués » (`premierJour`, champ facultatif des données).
  - Date de départ : au plus 2 ans avant ou après aujourd'hui.
  - Données abîmées à l'import : refusées avec un message, rien n'est remplacé.
  - Un repos continue de compter quand l'app est fermée ou le téléphone en veille.
  - Séance en plus : allégée et avec la même réserve que les séances de la semaine (semaine 13, reprise, semaine légère).
  - Anciens scripts Python de test (parcours, hors connexion, téléphone, essai, contrôles des dessins) retirés : les mêmes
    contrôles sont dans `app/e2e/`, lancés à chaque envoi.

- Retours de Mewen (23/12, premiers essais) :
  - Repos : 1 min 30 dès qu'un gros muscle travaille (fessiers, quadriceps, ischios, dos, pecs), 1 min pour les petits (épaules,
    arrière d'épaule, biceps, triceps, abdos), jamais plus. Superset : le plus long des deux. Remplace les repos par
    exercice du cahier des charges (jusqu'à 2 min). Durées affichées recalculées :
    celles du cahier des charges moins le repos gagné, arrondies à 5 min (exemples : Haut du corps 70 → 65 min, Poussée 70 → 60).
  - Séance test : la 1re série s'affiche « Test » au lieu de « À vide » (elle se fait à la charge la plus légère, 1 cran par exemple).
  - « Passer » sur tous les chronos d'exercice et d'échauffement (avant, « 3, 2, 1 », pendant, « Change de côté »). Il saute la série
    en cours, sans repos. Elle n'est pas comptée : si une série manque, l'exercice garde sa charge et sa durée.
    Les échauffements sans chrono avaient déjà « Suivant », et les repos avaient déjà « Passer ».
  - Calendrier (24/12) : 4 semaines à venir en pointillés, « si tu gardes ce rythme ». L'app suppose faites les séances prévues, bonus
    compris, et recalcule tout à chaque ouverture ; rien n'est enregistré. Pendant l'essai : l'essai, puis le vrai programme.
    Séance faite un autre jour, ou en plus : ce qui reste bouge au plus près.
  - Règle des 48 h (décision de Mewen, 24/12) : les bras en fin de séance Fessiers ne comptent plus. Elle reste entre deux séances du haut
    du corps (Haut du corps, Tirage, Poussée, Bonus, séance en plus de bras). Dès qu'il y a autant de jours de salle que de séances,
    chaque séance a sa place (toutes les combinaisons testées).
  - Abduction au pendule (24/12) : remplace l'abduction machine dans tout le programme (S1, puis Fessiers B). Une jambe après l'autre, 12 à 15
    répétitions par jambe (au lieu de 15 à 20 : même fourchette que le kickback, l'autre exercice une jambe), mêmes séries, 1 min 30 de repos,
    séance test au premier cran, machine « pendule » dans Mon matériel. Remplaçants : version au sol, puis abduction machine.
    L'abduction machine garde ses réglages et reste dans la bibliothèque. 93e dessin.
  - Rowing assis à la poulie en semaines 1 et 2 (24/12), à la place du rowing haltère un bras : plus simple pour débuter. Mêmes séries.
    L'haltère arrive en semaine 3, avec sa séance test. Remplaçant : l'haltère.
  - Leg extension et mollets assis à la machine (24/12), de temps en temps : 2 séries en toute fin de séance Fessiers. Leg extension
    en Fessiers A (semaines 4, 7, 10, 16, 19, 22, 25), mollets en Fessiers B (5, 8, 11, 14, 17, 20, 23) ; jamais deux la même
    semaine, rien en semaines 1-3, 12 et 13. Leg extension 8-12, repos 1 min 30 ; mollets 15-20 (Kassiano 2024), repos 1 min.
    Zone à part, « Jambes » : ne compte pas dans les séries de fessiers, le rattrapage, le bilan, le focus ni les séances en plus.
    Environ 5 min de plus ces jours-là. Machine prise : on passe l'exercice. « Pas disponible » : il ne revient plus.
  - Leg curl (24/12, accord de Mewen) : 2 séries de 10 à 15, 1 min 30 de repos, en toute fin de Fessiers B les semaines 6, 9, 15, 18, 21
    et 24 : la semaine sur trois qui n'avait ni leg extension ni mollets. L'arrière des cuisses passe de 3 à 5 séries ces semaines-là.
    Il passe de la zone fessiers (hors programme) à la zone « Jambes », avec les mêmes règles que les deux autres.
  - Leg extension : jamais plus de 12 répétitions (demande de Mewen). La règle « 3 répétitions de plus avant un pas moyen » ne s'y applique
    pas : à 12, la charge monte et on repart à 8.
  - Triceps à la poulie corde en semaines 1 et 2 (24/12), à la place de l'extension haltère assise : mêmes séries, même superset. L'haltère
    arrive en semaine 3 avec sa séance test ; jusqu'en semaine 8, la poulie garde 4 séries de triceps sur 7.
  - Leur charge peut monter tant que l'absence reste sous 28 jours (21 pour les autres) : 3 semaines, c'est leur rythme normal.
  - Machine à mollets : à disques par défaut, réglable dans Mon matériel. Mollets colorés sur la silhouette les semaines où ils
    sont travaillés, gris « entretien » sinon.
  - Preuve : 25 semaines simulées, comparées à la version précédente (6718d1a) : identiques, ces 2 exercices mis à part.
  - Répétitions : inchangées (jusqu'à 20 pour bras, élévations, abductions). Limiter à 12 casserait la progression des petites charges.

## Versions

- **1.2.0** (mise en ligne le 25/12, avec l'accord de Mewen) : calendrier des 4 prochaines semaines ; abduction au pendule ; rowing assis à la poulie en semaines 1 et 2 ;
  triceps à la poulie en semaines 1 et 2 ; leg extension, mollets et leg curl de temps en temps ; les séances prévues se
  replacent toutes seules quand l'ordre change, et les règles de repos comptent aussi d'une semaine à l'autre. Format des données inchangé.
- **1.1.0** (23/12) : série « Test », repos de 1 min 30 au plus, durées recalculées, « Passer » sur tous les chronos, numéro de version
  affiché en bas des Réglages. Mise à jour essayée pour de vrai depuis la 1.0.0 : données et séance en cours gardées.
- **1.0.0** (23/12, commit 72eedff) : première mise en ligne.

Revenir à la version d'avant : sur GitHub, Actions → « Mise en ligne de l'app » → le passage de la version voulue → « Re-run all jobs »
(possible 30 jours). Ensuite, ou après 30 jours : annuler les commits dans `main` (`git revert`), puis relancer la mise en ligne.
Le format des données n'a pas changé : la 1.0.0 relit celles de la 1.1.0. La 1.1.0 relit celles de la 1.2.0 (essayé), mais seulement tant
qu'Yléna n'a fait ni leg extension ni mollets assis (semaine 4) : elle ne connaît pas ces exercices et affiche « Oups ». Rien n'est effacé,
mais après la semaine 4, corriger la 1.2.0 plutôt que revenir en arrière.

## Problèmes restants

- 6 détails cosmétiques, notés sans être corrigés comme demandé : `VALIDATION.md`, C1 à C6.
- Les anciens poids d'exemple des tests restent dans l'historique Git (visible, le dépôt est public). Les effacer obligerait à
  réécrire l'historique : à décider par Mewen.
- La branche `tmp-safari` reste sur GitHub (impossible à supprimer d'ici) : sans effet, à supprimer à la main.
- Le dépôt doit rester public : sinon GitHub Pages (gratuit) coupe la mise en ligne.

## Pas testable ici

- La semaine d'essai réelle avec Yléna.
- Le comportement exact de Safari sur iPhone (stockage persistant, installation sur l'écran d'accueil, écran qui reste
  allumé, mise à jour de l'app) : simulé dans le navigateur, à vérifier sur le téléphone pendant la semaine d'essai.

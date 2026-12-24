/**
 * Les textes du bouton « i » : un par exercice, une ou deux phrases (réglage, bon geste, erreur qui blesse).
 * Ils complètent les 3 consignes du dessin. Source : doc « Biche InShape — les « i » des 76 exercices », complété à chaque exercice ajouté
 * (https://claude.ai/artifact/HxThc8sJKA55GpytzLvGXT), relu par Claude le 22/12 (Mewen fait confiance).
 * « Abduction au pendule » (24/12) : réglages de la notice Life Fitness « Multi-Hip » ; bassin et buste stables, revues d'études PMC4595911
 * et PMC12372021.
 */
export const DETAILS: Readonly<Record<string, string>> = {
  // Fessiers
  'rdl-halteres':
    "Pieds largeur de hanches, genoux légèrement fléchis : pousse les fesses en arrière en gardant les haltères contre les cuisses, et arrête la descente dès que le dos commence à s'arrondir. Remonte en poussant les hanches vers l'avant, sans te pencher en arrière en haut.",
  'squat-gobelet':
    'Pieds un peu plus larges que les hanches, pointes légèrement ouvertes : descends entre tes jambes, talons au sol et poitrine haute. Si les talons décollent, descends un peu moins bas.',
  'squat-machine':
    'Cale bien les épaules sous les appuis et place les pieds au milieu de la plateforme, largeur de hanches. Descends sans que le bas du dos se décolle du dossier, et ne verrouille pas les genoux en haut.',
  'presse-pieds-hauts':
    'Pieds en haut de la plateforme, largeur de hanches : plus les pieds sont hauts, plus les fessiers travaillent. Descends tant que le bas du dos reste collé au dossier, puis pousse avec les talons sans verrouiller les genoux.',
  'hip-thrust-barre':
    "Bas des omoplates contre le banc, mousse sur la barre au pli des hanches, pieds placés pour que les tibias soient verticaux en haut. Monte jusqu'au buste à l'horizontale, pas plus haut : en haut, rentre légèrement le bassin au lieu de creuser le bas du dos.",
  'hip-thrust-machine':
    "Règle le dossier sous les omoplates et l'appui au pli des hanches, pieds placés pour que les tibias soient verticaux en haut. En haut, rentre légèrement le bassin au lieu de creuser le dos.",
  'pont-fessier-au-sol':
    "Allongée sur le dos, pieds à plat près des fesses, largeur de hanches, bras au sol. Monte jusqu'à l'alignement genoux, hanches, épaules en poussant dans les talons, sans creuser le bas du dos.",
  'kas-glute-bridge':
    "Même installation que le hip thrust, mais petite amplitude : descends de quelques centimètres seulement et remonte, sans jamais reposer la barre. Si tu sens le bas du dos, c'est que tu cambres : rentre le menton et le bassin.",
  'step-up-banc-bas':
    'Monte en poussant avec la jambe posée sur le banc : celle du sol ne fait que suivre. Buste légèrement penché en avant pour mieux sentir le fessier, et redescends lentement sans te laisser tomber.',
  'fentes-arriere':
    "Grand pas en arrière, descends jusqu'à ce que le genou arrière frôle le sol, le poids sur le pied avant. Remonte en poussant dans le talon avant ; si l'équilibre est difficile, tiens un support d'une main.",
  'presse-une-jambe':
    "Pied au centre de la plateforme, l'autre posé sur le cadre ou au sol. Descends tant que les fesses restent collées au siège, et ne verrouille pas le genou en haut.",
  'split-squat-bulgare':
    "Lacets du pied arrière posés sur un banc, pied avant assez loin pour que le genou reste au-dessus du pied en bas. Buste légèrement penché et descente lente : la jambe avant travaille, l'arrière sert seulement à l'équilibre.",
  'abduction-pendule':
    "Debout face à la machine, mains sur les poignées : règle la hanche qui travaille en face de l'axe qui tourne, et le rouleau à l'extérieur de la cuisse, juste au-dessus du genou. Écarte la jambe sur le côté sans pencher le buste (si tu dois te pencher, c'est trop lourd), puis change de jambe à la fin de la série.",
  'abduction-machine':
    "Appuis contre l'extérieur des genoux, dos au dossier ou buste un peu penché en avant (plus de fessiers). Écarte sans à-coup et retiens le retour : les plaques ne doivent pas claquer.",
  'kickback-poulie':
    "Sangle à la cheville, mains sur la machine, buste penché, genou d'appui légèrement fléchi. Pousse le talon vers l'arrière et arrête dès que le bas du dos commence à se creuser.",
  'extension-hanche-machine':
    "Règle la machine pour que ta hanche soit en face de l'axe qui tourne, bassin collé à l'appui. Pousse vers l'arrière jusqu'à ce que la jambe soit dans l'alignement du corps, pas plus loin : au-delà, c'est le bas du dos qui se creuse.",
  'extension-45-fessiers':
    'Appui juste sous le pli des hanches pour pouvoir te plier, pieds légèrement ouverts, haut du dos un peu arrondi, menton rentré. Monte en serrant les fessiers et arrête-toi corps aligné, jamais en arrière.',
  'abduction-couchee-cote':
    "Allongée sur le côté, jambe du dessous pliée, hanches bien empilées. Monte la jambe tendue légèrement vers l'arrière, pointe de pied vers l'avant, sans rouler le bassin en arrière.",
  'rdl-une-jambe':
    "Une main sur un support, l'haltère dans l'autre, jambe d'appui légèrement fléchie. Bascule le buste en envoyant l'autre jambe en arrière, hanches face au sol, et arrête avant que le dos s'arrondisse.",
  'hip-thrust-une-jambe':
    "Même installation que le hip thrust, un pied au centre, l'autre jambe pliée en l'air. Monte sans que le bassin penche d'un côté ; s'il tourne, réduis l'amplitude.",
  'leg-extension':
    "Règle le dossier pour que tes genoux soient juste en face de l'axe de la machine, le rouleau juste au-dessus des chevilles, puis tiens les poignées et tends les jambes sans à-coup. Redescends en 3 secondes, sans laisser tomber la charge ; si le devant du genou te gêne, baisse la charge, et si ça fait mal, arrête l'exercice.",
  'mollets-machine':
    "Avant du pied sur la marche, coussin posé juste au-dessus des genoux : laisse descendre les talons bien bas, puis monte le plus haut possible sur la pointe, sans rebondir. Si la machine n'a qu'une seule tige, mets les deux disques dessus ; remets la sécurité avant de sortir les jambes.",
  'leg-curl':
    "Rouleau juste au-dessus des talons, genou en face de l'axe de la machine. Plie complètement sans décoller les hanches, puis reviens lentement sans laisser tomber la charge.",

  // Bras
  'curl-incline-halteres':
    "Banc incliné à 45-60°, dos et tête collés, bras pendants derrière le corps. Monte sans avancer les coudes et redescends jusqu'au bras presque tendu, sans le bloquer.",
  'curl-pupitre-haltere':
    "Règle le siège pour que l'aisselle soit calée en haut du pupitre. Redescends lentement jusqu'au bras presque tendu : c'est en bas, bras tendu d'un coup, que le coude se blesse.",
  'curl-marteau-poulie-corde':
    "Poulie en bas, corde tenue pouces vers le haut, coudes collés au corps. Monte jusqu'aux avant-bras verticaux sans balancer le buste.",
  'curl-marteau-halteres':
    "Paumes face à face tout le long, coudes collés aux côtés. Monte sans donner d'élan avec les hanches ni lever les épaules.",
  'curl-poulie-basse':
    "Barre ou poignée en bas, un petit pas en arrière pour que le câble tire déjà en bas. Coudes fixes au corps, monte et redescends lentement jusqu'au bras presque tendu.",
  'curl-barre-ez':
    "Mains sur les parties inclinées de la barre, largeur d'épaules, poignets dans l'axe des avant-bras. Garde les coudes immobiles et le buste droit : si tu dois te pencher en arrière, la charge est trop lourde.",
  'curl-bayesien-poulie':
    'Poulie en bas, dos à la machine, un pas en avant pour que le bras parte légèrement derrière le corps. Garde le coude en arrière pendant la montée : si le câble touche ton avant-bras, avance un peu le buste.',
  'extension-haltere-assise':
    "Assise, dossier vertical, haltère tenu à deux mains sous le disque du haut. Coudes pointés vers l'avant et assez serrés, descends doucement derrière la tête, sans creuser le bas du dos.",
  'extension-poulie-corde':
    'Poulie en haut, coudes collés au corps, buste un peu penché. Tends les bras en écartant la corde en bas, sans que les coudes avancent.',
  'extension-poulie-un-bras':
    "Poulie en haut, poignée en main, coude collé au côté. Seul l'avant-bras bouge ; remonte lentement jusqu'à l'angle droit.",
  'barre-au-front-halteres':
    'Allongée sur le banc, bras verticaux, paumes face à face. Plie seulement les coudes pour descendre les haltères à côté de la tête, coudes qui restent pointés vers le plafond.',
  'kickback-triceps-poulie':
    "Poulie en bas, buste penché et dos plat, haut du bras collé au corps et parallèle au sol. Tends l'avant-bras vers l'arrière sans bouger l'épaule, et retiens le retour.",
  'extension-tete-poulie-corde':
    "Dos à la poulie, un pied devant, corde derrière la tête, coudes près des oreilles. Tends les bras vers l'avant et le haut sans creuser le bas du dos : serre les abdos.",
  'dips-assistes-machine':
    "Plus le contrepoids est lourd, plus c'est facile : commence assez aidée. Descends jusqu'aux coudes à angle droit, pas plus bas, épaules basses ; arrête plus tôt si l'avant de l'épaule tire.",

  // Dos
  'tirage-vertical':
    'Cuisses bien calées sous les boudins, mains un peu plus larges que les épaules. Tire la barre vers le haut de la poitrine en descendant les coudes, buste à peine incliné, jamais derrière la nuque.',
  'tractions-elastique':
    'Élastique bien noué à la barre, un pied ou les genoux dedans ; un élastique plus épais aide plus. Pars bras presque tendus, épaules basses, monte le menton au-dessus de la barre sans coups de jambes, et redescends lentement.',
  'rowing-haltere-un-bras':
    "Main et genou du même côté sur le banc, dos plat. Tire l'haltère vers la hanche, coude près du corps, sans tourner le buste pour aider.",
  'oiseau-machine':
    "Face au dossier, poignées à hauteur d'épaules, siège réglé pour que les bras soient horizontaux. Ouvre les bras vers l'arrière, coudes légèrement fléchis, sans lever les épaules vers les oreilles.",
  'pull-over-poulie':
    "Poulie en haut, barre ou corde, un pas en arrière, buste penché, bras presque tendus. Descends les mains jusqu'aux cuisses en arc de cercle, sans plier davantage les coudes ni creuser le dos.",
  'tractions-assistees-machine':
    "Plus le contrepoids est lourd, plus c'est facile. Genoux sur le plateau, descends jusqu'aux bras presque tendus, puis monte en tirant les coudes vers les côtes, sans te lancer.",
  'tirage-vertical-prise-neutre':
    "Poignée en V, cuisses calées, buste légèrement en arrière. Tire la poignée vers le haut de la poitrine, coudes collés au corps, puis remonte jusqu'aux bras tendus sans laisser les épaules monter vers les oreilles.",
  'rowing-assis-poulie':
    'Pieds calés, genoux légèrement fléchis, dos droit. Tire la poignée vers le nombril en serrant les omoplates, sans te pencher en arrière pour aider ni arrondir le dos au retour.',
  'face-pull-poulie-corde':
    "Poulie à hauteur du visage, corde tenue pouces vers toi. Tire vers le front en écartant les mains, coudes hauts, jusqu'à ce que les mains soient à côté des oreilles ; charge légère.",
  'rowing-poulie-un-bras':
    "Poulie à hauteur de poitrine ou en bas, une main, l'autre sur la hanche ou la machine. Tire le coude vers l'arrière près du corps, sans tourner le buste.",
  'tirage-machine-prise-large':
    "Siège réglé pour que les poignées soient au-dessus de la tête, bras tendus. Tire vers le haut de la poitrine, coudes vers le bas et l'arrière, sans te jeter en arrière.",
  'rowing-barre-buste-penche':
    "Genoux fléchis, buste penché vers 45°, dos bien plat et abdos serrés. Tire la barre vers le bas du ventre ; si le dos s'arrondit ou si tu te redresses pour monter, allège.",

  // Épaules
  'elevations-laterales-halteres':
    "Monte les haltères un peu vers l'avant (on doit presque les voir du coin de l'œil), coudes légèrement fléchis, jusqu'à hauteur d'épaules, pas plus haut. Prends léger : si tu balances le buste ou si les épaules montent vers les oreilles, c'est trop lourd.",
  'developpe-epaules-halteres-assis':
    "Dossier presque vertical, haltères à hauteur d'oreilles, coudes un peu vers l'avant. Pousse vers le haut sans cambrer le bas du dos et sans cogner les haltères en haut.",
  'elevations-laterales-poulie':
    "Poulie en bas, de côté, poignée tenue par la main la plus éloignée, câble devant le corps. Monte jusqu'à hauteur d'épaule sans pencher le buste, et retiens bien la descente.",
  'elevations-laterales-machine':
    "Règle le siège pour que les épaules soient en face de l'axe de la machine, appuis contre l'extérieur des bras. Monte jusqu'à l'horizontale sans hausser les épaules.",
  'developpe-epaules-machine':
    "Siège réglé pour que les poignées partent à hauteur d'épaules. Dos collé au dossier, pousse sans verrouiller les coudes en haut.",
  'developpe-militaire-barre':
    'Debout, mains un peu plus larges que les épaules, fesses et abdos serrés. Recule la tête pour laisser passer la barre et pousse-la droit au-dessus de la tête, sans te pencher en arrière.',
  'developpe-arnold':
    "Pars haltères devant le visage, paumes vers toi, puis tourne-les vers l'avant en poussant. Mouvement lent et fluide, dos collé au dossier, sans cambrer.",
  'elevation-laterale-penchee':
    "Debout de côté près d'un poteau, tiens-le d'une main et penche le corps de l'autre côté, haltère dans la main libre. Monte le bras sur le côté, coude légèrement fléchi, jusqu'à hauteur d'épaule sans hausser l'épaule ; charge légère.",
  'pompes-pike':
    "Fesses hautes en V à l'envers, mains un peu plus larges que les épaules : descends la tête vers le sol entre les mains, coudes vers l'arrière et pas sur les côtés. Si c'est trop dur, descends moins bas ; en pompe hindoue, plonge ensuite la poitrine vers l'avant et remonte en V sans creuser le bas du dos.",

  // Abdos
  'dead-bug':
    "Sur le dos, bras vers le plafond, genoux pliés à angle droit au-dessus des hanches. Tends un bras et la jambe opposée en expirant, le bas du dos reste plaqué au sol : s'il se décolle, réduis l'amplitude.",
  'gainage-lateral':
    "Coude sous l'épaule, pieds empilés ou l'un devant l'autre. Corps aligné de la tête aux pieds, hanches hautes : si elles tombent ou partent en arrière, arrête la série.",
  'pallof-press-poulie':
    "Poulie à hauteur de poitrine, de côté, pieds largeur d'épaules, poignée contre le sternum. Pousse les bras devant toi et tiens 2 secondes sans laisser le buste tourner vers la machine.",
  'crunch-poulie':
    'À genoux face à la poulie haute, corde tenue près de la tête (sur machine : bien calée dans le siège). Enroule le buste en rapprochant les côtes du bassin : les hanches ne bougent pas, et ce ne sont pas les bras qui tirent.',
  planche:
    'Coudes sous les épaules, corps droit, fesses et abdos serrés, bassin légèrement rentré. Arrête la série dès que le bas du dos se creuse ou que les fesses montent.',
  'planche-lestee':
    "Même position que la planche ; demande à quelqu'un de poser le disque sur le haut du dos, jamais sur le bas du dos. Arrête dès que le bassin s'affaisse.",
  'gainage-banane':
    "Sur le dos, bas du dos plaqué au sol, bras et jambes tendus et décollés du sol. Plus bras et jambes sont bas, plus c'est dur : remonte-les dès que le dos se décolle.",
  'bird-dog':
    "À quatre pattes, mains sous les épaules, genoux sous les hanches. Tends un bras et la jambe opposée jusqu'à l'horizontale, sans que le bassin tourne ni que le dos se creuse.",
  'pallof-press-elastique':
    "Élastique accroché à hauteur de poitrine, de côté, assez loin pour qu'il soit tendu dès le départ. Pousse les bras devant toi et reste face à l'avant : le buste ne tourne pas.",
  'gainage-lateral-genoux':
    "Coude sous l'épaule, genoux pliés, corps aligné des épaules aux genoux. Pousse les hanches vers le haut sans les laisser partir en arrière.",
  'releve-jambes-allongee':
    "Sur le dos, mains sous les fesses, bas du dos plaqué au sol. Monte les jambes à la verticale, redescends lentement et arrête avant que le dos se décolle ; plie un peu les genoux si c'est trop dur.",
  'roll-out-genoux':
    "Genoux sur un tapis, bassin légèrement rentré, abdos serrés avant de partir. Roule seulement jusqu'où le bas du dos reste droit, puis reviens en tirant avec les abdos ; si le dos se creuse, roule moins loin.",

  // Pecs
  'chest-press-machine':
    'Règle le siège pour que les poignées soient à hauteur du milieu de la poitrine. Omoplates serrées contre le dossier, pousse sans verrouiller les coudes et sans décoller les épaules du dossier.',
  'developpe-incline-halteres':
    "Banc incliné à 30-45°, omoplates serrées, pieds bien à plat. Descends les haltères sur les côtés du haut de la poitrine, coudes à environ 45° du corps, pas écartés à l'horizontale.",
  'developpe-couche-halteres':
    'Allongée, omoplates serrées et pieds à plat, haltères au-dessus de la poitrine. Descends sur les côtés de la poitrine, coudes à environ 45° du corps, sans descendre les haltères plus bas que la poitrine.',
  'developpe-incline-machine':
    "Siège réglé pour que les poignées partent au niveau du haut de la poitrine. Dos et omoplates collés au dossier, pousse vers le haut et l'avant sans hausser les épaules.",
  'pompes-inclinees':
    "Mains sur un banc ou une barre, un peu plus larges que les épaules ; plus l'appui est haut, plus c'est facile. Corps gainé et droit, descends la poitrine vers l'appui, coudes vers l'arrière et pas sur les côtés.",
  'ecarte-poulie-bas-haut':
    "Poulies en bas, un pas en avant, coudes légèrement fléchis et qui ne bougent plus. Ramène les mains vers le haut et le centre jusqu'à hauteur du menton, sans plier davantage les coudes ni hausser les épaules.",
  'pec-deck':
    'Siège réglé pour que les poignées soient à hauteur de poitrine, épaules collées au dossier. Ne laisse pas les bras partir trop loin derrière le corps au retour : arrête-toi quand tu sens un bon étirement.',
  'developpe-couche-barre':
    'Mains un peu plus larges que les épaules, omoplates serrées, pieds au sol ; travaille avec un pareur ou les sécurités réglées. Descends la barre contrôlée sur le bas de la poitrine, sans la faire rebondir.',
  'pompes-au-sol':
    "Mains un peu plus larges que les épaules, corps droit des talons à la tête, fesses et abdos serrés. Descends la poitrine près du sol, coudes vers l'arrière ; si le bassin tombe, passe aux pompes inclinées.",
};

/** Le texte « i » d'un exercice. */
export function detail(id: string): string {
  const t = DETAILS[id];
  if (!t) throw new Error(`Pas de texte « i » pour ${id}`);
  return t;
}

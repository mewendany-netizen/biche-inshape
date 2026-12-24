/**
 * Le programme : les séances de chaque semaine du programme (1 à 25), en formule 3 ou 4 séances.
 * Cahier des charges : onglet principal (« Le programme en 25 semaines », « Formule 3 séances »), onglet Semaine type
 * (cycle 1), onglet Cycle 2, onglets des zones.
 */
import { NOM_ZONE, ajouterSerie, allegerSeance, appliquerIndisponibles } from './ajustements';
import {
  type Bloc,
  type ContexteSemaine,
  type Criteres,
  type Formule,
  type IdSeance,
  type Item,
  type Jour,
  type Seance,
  reserve,
  NOM_SEANCE,
} from './seances';

function item(exo: string, series: number, o: Partial<Omit<Item, 'exo' | 'series'>> = {}): Item {
  return { exo, series, illustration: o.illustration ?? exo, leste: false, dropset: false, tempoLent: false, approche: [], ...o };
}

function seul(emplacement: string, i: Item, role: Bloc['role'] = 'principal'): Bloc {
  return { emplacement, type: 'exo', role, items: [i] };
}

function paire(emplacement: string, a: Item, b: Item, role: Bloc['role'] = 'superset'): Bloc {
  return { emplacement, type: 'superset', role, items: [a, b] };
}

/** Bloc du cycle 2 : 1, 2 ou 3 (semaines 14-17, 18-21, 22-25). */
function blocCycle2(semaine: number): 1 | 2 | 3 {
  return semaine <= 17 ? 1 : semaine <= 21 ? 2 : 3;
}

/** Tractions les semaines impaires du programme dès la semaine 3, tirage vertical les semaines paires. */
export function semaineTractions(semaine: number): boolean {
  return semaine >= 3 && semaine % 2 === 1;
}

// Séries d'approche : RDL 40 % puis 80 % ; hip thrust 1 série à environ 60 % ; premier exo du haut du corps 40 % puis 80 %.
const APPROCHE_RDL = [40, 80];

const APPROCHE_HIP_THRUST = [60];

const APPROCHE_HAUT = [40, 80];

// ----- Cycle 1 (semaines 1 à 12 ; la semaine 13 reprend la semaine 12)

function fessiersA1(s: number): Bloc[] {
  if (s <= 2) {
    return [
      seul('fa-etirement', item('rdl-halteres', 2, { approche: APPROCHE_RDL })),
      seul('fa-contraction', item('hip-thrust-machine', 2, { approche: APPROCHE_HIP_THRUST })),
      seul('fa-unilateral', item('step-up-banc-bas', 2)),
      s === 1 ? seul('fa-isolation', item('abduction-pendule', 2)) : seul('fa-isolation', item('kickback-poulie', 2)),
    ];
  }
  if (s <= 8) {
    const cinq = s >= 5;
    return [
      seul('fa-etirement', item('rdl-halteres', 3, { approche: APPROCHE_RDL })),
      seul('fa-contraction', item('hip-thrust-barre', 3, { approche: APPROCHE_HIP_THRUST })),
      seul('fa-unilateral', item(cinq ? 'presse-une-jambe' : 'step-up-banc-bas', 2)),
      seul('fa-isolation', item(cinq ? 'extension-hanche-machine' : 'kickback-poulie', 2)),
      paire('fa-finisher', item('curl-pupitre-haltere', 2), item('extension-poulie-corde', 2), 'finisher'),
    ];
  }
  return [
    seul('fa-etirement', item('rdl-halteres', 3, { approche: APPROCHE_RDL })),
    seul('fa-contraction', item('hip-thrust-barre', 4, { approche: APPROCHE_HIP_THRUST })),
    seul('fa-unilateral', item('step-up-banc-bas', 2)),
    seul('fa-isolation', item('kickback-poulie', 3)),
    paire('fa-superset-bras', item('curl-incline-halteres', 4), item('extension-haltere-assise', 4)),
  ];
}

function fessiersB1(s: number): Bloc[] {
  const gainage = seul('fb-gainage', item('gainage-lateral', 2), 'abdos');
  if (s <= 4) {
    const n = s <= 2 ? 2 : 3;
    const blocs = [
      seul('fb-etirement', item('squat-gobelet', n)),
      seul('fb-contraction', item('hip-thrust-machine', n, { approche: APPROCHE_HIP_THRUST })),
      seul('fb-unilateral', item('fentes-arriere', 2)),
      seul('fb-isolation', item('abduction-pendule', 2)),
    ];
    if (s >= 3) blocs.push(paire('fb-finisher', item('curl-marteau-poulie-corde', 2), item('extension-poulie-un-bras', 2), 'finisher'));
    return [...blocs, gainage];
  }
  if (s <= 8) {
    return [
      seul('fb-etirement', item('squat-machine', 3)),
      seul('fb-contraction', item('kas-glute-bridge', 3, { approche: APPROCHE_HIP_THRUST })),
      seul('fb-unilateral', item('split-squat-bulgare', 2)),
      seul('fb-isolation', item('abduction-pendule', 2)),
      paire('fb-finisher', item('curl-marteau-poulie-corde', 2), item('extension-poulie-un-bras', 2), 'finisher'),
      gainage,
    ];
  }
  return [
    seul('fb-etirement', item('presse-pieds-hauts', 3)),
    seul('fb-contraction', item('hip-thrust-machine', 4, { approche: APPROCHE_HIP_THRUST })),
    seul('fb-unilateral', item('split-squat-bulgare', 2)),
    seul('fb-isolation', item('abduction-pendule', 3)),
    paire('fb-superset-dos-epaules', item('rowing-haltere-un-bras', 3), item('elevations-laterales-halteres', 3)),
    gainage,
  ];
}

function hautDuCorps1(s: number): Bloc[] {
  const debut = s <= 2;
  const largeur = semaineTractions(s) ? 'tractions-elastique' : 'tirage-vertical';
  const abdos: Bloc[] = debut
    ? [seul('hc-abdos-1', item('dead-bug', 2), 'abdos')]
    : s <= 4
      ? [seul('hc-abdos-1', item('dead-bug', 2), 'abdos'), seul('hc-abdos-3', item('pallof-press-poulie', 1), 'abdos')]
      : [
          seul('hc-abdos-1', item('dead-bug', 1), 'abdos'),
          seul('hc-abdos-2', item('crunch-poulie', 1), 'abdos'),
          seul('hc-abdos-3', item('pallof-press-poulie', 1), 'abdos'),
        ];
  return [
    seul('hc-largeur', item(largeur, debut ? 2 : 4, { approche: APPROCHE_HAUT })),
    seul('hc-pecs', item('chest-press-machine', debut ? 2 : 3)),
    // Assise et calée pour apprendre à tirer avec le dos, puis l'haltère dès la semaine 3 (décision du 24/12).
    seul('hc-epaisseur', debut ? item('rowing-assis-poulie', 2) : item('rowing-haltere-un-bras', 4)),
    seul('hc-cote', item('elevations-laterales-halteres', debut ? 2 : 4)),
    seul('hc-haut-du-dos', item('oiseau-machine', 2)),
    // Triceps à la poulie pour commencer, puis l'haltère au-dessus de la tête dès la semaine 3 (décision du 24/12).
    s <= 8
      ? paire('hc-superset-bras', item('curl-incline-halteres', 3), item(debut ? 'extension-poulie-corde' : 'extension-haltere-assise', 3))
      : paire('hc-superset-bras', item('curl-pupitre-haltere', 3), item('extension-poulie-corde', 3)),
    ...abdos,
  ];
}

// ----- Cycle 2 (semaines 14 à 25)

function fessiersA2(s: number, formule: Formule): Bloc[] {
  const b = blocCycle2(s);
  const unilateral =
    b === 1
      ? item('step-up-banc-bas', 2, { leste: true, illustration: 'step-up-leste' })
      : b === 2
        ? item('presse-une-jambe', 3)
        : item('hip-thrust-une-jambe', 3);
  const blocs = [
    seul('fa-etirement', item('rdl-halteres', 3, { approche: APPROCHE_RDL })),
    seul('fa-contraction', item('hip-thrust-barre', 4, { approche: APPROCHE_HIP_THRUST, tempoLent: b === 2 })),
    seul('fa-unilateral', unilateral),
    seul('fa-isolation', item(b === 2 ? 'extension-hanche-machine' : 'kickback-poulie', 3)),
  ];
  if (formule === 3) blocs.push(paire('fa-superset-bras', item('curl-incline-halteres', 4), item('extension-haltere-assise', 4)));
  return blocs;
}

function fessiersB2(s: number, formule: Formule): Bloc[] {
  const b = blocCycle2(s);
  const unilateral =
    b === 2
      ? item('rdl-une-jambe', 3)
      : item('split-squat-bulgare', b === 1 ? 2 : 3, { leste: true, illustration: 'split-squat-bulgare-leste' });
  const blocs = [
    seul('fb-etirement', item(b === 2 ? 'presse-pieds-hauts' : 'squat-machine', 3)),
    seul('fb-contraction', item(b === 2 ? 'hip-thrust-machine' : 'kas-glute-bridge', 4, { approche: APPROCHE_HIP_THRUST })),
    seul('fb-unilateral', unilateral),
    seul('fb-isolation', item('abduction-pendule', 3, { dropset: b !== 2 })),
  ];
  if (formule === 3)
    blocs.push(paire('fb-superset-dos-epaules', item('rowing-haltere-un-bras', 4), item('elevations-laterales-halteres', 4)));
  blocs.push(seul('fb-gainage', item('gainage-lateral', 2), 'abdos'));
  return blocs;
}

/**
 * Jambes, de temps en temps (décision du 24/12) : 2 séries en toute fin de séance, sans rien changer avant. Une semaine le leg
 * extension en fin de Fessiers A, la suivante les mollets en fin de Fessiers B, la troisième le leg curl en fin de Fessiers B. Pas
 * en semaines 1-3, ni en semaine 12, que la transition (semaine 13) reprend.
 */
function jambes(s: number, seance: 'fessiers-a' | 'fessiers-b'): Bloc[] {
  if (s < 4 || s === 12) return [];
  if (seance === 'fessiers-a') return s % 3 === 1 ? [seul('fa-jambes', item('leg-extension', 2))] : [];
  return s % 3 === 1 ? [] : [seul('fb-jambes', item(s % 3 === 2 ? 'mollets-machine' : 'leg-curl', 2))];
}

function deuxiemeExoDos(s: number, c: Criteres): string {
  const b = blocCycle2(s);
  if (b === 1) return 'rowing-poulie-un-bras';
  if (b === 2) return 'tirage-machine-prise-large';
  return c.rowingBarre ? 'rowing-barre-buste-penche' : 'tirage-machine-prise-large';
}

function tirage2(s: number, c: Criteres): Bloc[] {
  const b = blocCycle2(s);
  const largeur = semaineTractions(s) ? 'tractions-elastique' : 'tirage-vertical';
  return [
    seul('ti-largeur', item(largeur, b === 1 ? 3 : 4, { approche: APPROCHE_HAUT })),
    seul('ti-epaisseur', item('rowing-haltere-un-bras', 4)),
    seul('ti-rotation', item(deuxiemeExoDos(s, c), b === 1 ? 4 : 3)),
    seul('ti-haut-du-dos', item('oiseau-machine', 3)),
    paire('ti-superset-bras', item('curl-incline-halteres', 4), item('extension-haltere-assise', 4)),
    seul('ti-abdos-1', item('crunch-poulie', 2), 'abdos'),
    seul('ti-abdos-2', item('pallof-press-poulie', 1), 'abdos'),
  ];
}

function poussee2(s: number, c: Criteres): Bloc[] {
  const b = blocCycle2(s);
  const pecs2 = b === 1 ? 'chest-press-machine' : b === 3 && c.developpeCoucheBarre ? 'developpe-couche-barre' : 'ecarte-poulie-bas-haut';
  const abdos =
    b === 1 ? (c.plancheLestee ? 'planche-lestee' : 'planche') : b === 3 && c.rollOut ? 'roll-out-genoux' : 'releve-jambes-allongee';
  return [
    seul('po-pecs-haut', item('developpe-incline-halteres', b === 3 ? 4 : 3, { approche: APPROCHE_HAUT })),
    seul('po-pecs-2', item(pecs2, 3)),
    seul('po-developpe-epaules', item(b === 3 ? 'developpe-arnold' : 'developpe-epaules-halteres-assis', 3)),
    seul('po-cote', item('elevations-laterales-halteres', 4)),
    paire('po-superset-bras', item('curl-pupitre-haltere', 4), item('extension-poulie-corde', 4)),
    seul('po-abdos', item(abdos, 3), 'abdos'),
  ];
}

function bonus2(s: number): Bloc[] {
  const b = blocCycle2(s);
  const ss1: [string, string] =
    b === 1
      ? ['curl-barre-ez', 'barre-au-front-halteres']
      : b === 2
        ? ['curl-bayesien-poulie', 'extension-tete-poulie-corde']
        : ['curl-marteau-halteres', 'dips-assistes-machine'];
  return [
    seul('bo-cote', item(b === 2 ? 'elevation-laterale-penchee' : 'elevations-laterales-poulie', 3, { approche: APPROCHE_HAUT })),
    paire('bo-superset-1', item(ss1[0], 3), item(ss1[1], 3)),
    paire('bo-superset-2', item('curl-poulie-basse', 3), item('kickback-triceps-poulie', 3)),
    seul('bo-abdos', item('gainage-banane', 3), 'abdos'),
  ];
}

function hautDuCorps2(s: number, c: Criteres): Bloc[] {
  const b = blocCycle2(s);
  const largeur = semaineTractions(s) ? 'tractions-elastique' : 'tirage-vertical';
  return [
    seul('hc-largeur', item(largeur, 4, { approche: APPROCHE_HAUT })),
    seul('hc-pecs-haut', item('developpe-incline-halteres', 3)),
    seul('hc-dos-2', item(deuxiemeExoDos(s, c), 3)),
    seul('hc-developpe-epaules', item(b === 3 ? 'developpe-arnold' : 'developpe-epaules-halteres-assis', 3)),
    seul('hc-haut-du-dos', item('oiseau-machine', 3)),
    paire('hc-superset-bras', item('curl-pupitre-haltere', 4), item('extension-poulie-corde', 4)),
    seul('hc-abdos-1', item('crunch-poulie', 2), 'abdos'),
    seul('hc-abdos-2', item('pallof-press-poulie', 1), 'abdos'),
  ];
}

function seance(id: IdSeance, jour: Jour, blocs: Bloc[], s: number, o: Partial<Seance> = {}): Seance {
  const fessiers = id === 'fessiers-a' || id === 'fessiers-b';
  return {
    id,
    nom: NOM_SEANCE[id],
    jour,
    facultative: false,
    echauffement: fessiers ? 'fessiers' : 'haut',
    reserve: reserve(s),
    allegee: false,
    essaiTractionSansAide: false,
    blocs: id === 'fessiers-a' || id === 'fessiers-b' ? [...blocs, ...jambes(s, id)] : blocs,
    ajustements: [],
    ...o,
  };
}

/** Formule réellement appliquée : 3 séances jusqu'à la semaine 13, puis le choix d'Yléna. */
function formuleEffective(semaine: number, choix: Formule): Formule {
  return semaine <= 13 ? 3 : choix;
}

/** Les séances prévues d'une semaine du programme, avant ajustements. */
function semaineDeBase(ctx: ContexteSemaine): Seance[] {
  const s = Math.min(25, Math.max(1, ctx.semaine));
  if (s === 13) {
    // Transition : les séances de la semaine 12, allégées.
    return semaineDeBase({ ...ctx, semaine: 12 });
  }
  if (s === 1) return [seance('fessiers-a', 'lundi', fessiersA1(1), 1), seance('haut-du-corps', 'vendredi', hautDuCorps1(1), 1)];
  if (s <= 12) {
    return [
      seance('fessiers-a', 'lundi', fessiersA1(s), s),
      seance('haut-du-corps', 'mercredi', hautDuCorps1(s), s),
      seance('fessiers-b', 'vendredi', fessiersB1(s), s),
    ];
  }
  if (formuleEffective(s, ctx.formule) === 3) {
    return [
      seance('fessiers-a', 'lundi', fessiersA2(s, 3), s),
      seance('haut-du-corps', 'mercredi', hautDuCorps2(s, ctx.criteres), s),
      seance('fessiers-b', 'vendredi', fessiersB2(s, 3), s),
    ];
  }
  return [
    seance('tirage', 'lundi', tirage2(s, ctx.criteres), s),
    seance('fessiers-a', 'mardi', fessiersA2(s, 4), s),
    seance('bonus', 'mercredi', bonus2(s), s, { facultative: true }),
    seance('fessiers-b', 'vendredi', fessiersB2(s, 4), s),
    seance('poussee', 'samedi', poussee2(s, ctx.criteres), s),
  ];
}

/**
 * Les séances d'une semaine du programme, prêtes à être faites.
 * Ordre des ajustements : matériel absent, bilan (cycle 2), récap, allègement.
 */
export function semaineType(ctx: ContexteSemaine): Seance[] {
  let seances = appliquerIndisponibles(semaineDeBase(ctx), ctx);
  const s = ctx.semaine;
  if (s >= 14) {
    const servis = new Set<string>();
    for (const z of ctx.zonesBilan.slice(0, 2))
      seances = ajouterSerie(seances, z, 2, ctx, servis, true, `tu as choisi d'insister sur ${NOM_ZONE[z]}`).seances;
  }
  const allegee = ctx.allegee || s === 13;
  if (!allegee) {
    const servis = new Set<string>();
    for (const z of ctx.zonesRecap) {
      if (z === 'pecs') continue; // jamais pour les pecs, les cuisses ni les mollets
      seances = ajouterSerie(seances, z, 1, ctx, servis, false, `rattrapage de la semaine dernière (${NOM_ZONE[z]})`).seances;
    }
  }
  if (allegee) {
    const pourquoi = s === 13 ? 'Semaine de transition' : ctx.raisonAllegee === 'reprise' ? 'Reprise en douceur' : 'Semaine légère';
    seances = seances.map((x) => ({
      ...allegerSeance(x),
      ajustements: [...x.ajustements, `${pourquoi} : moitié des séries, charges un peu plus légères.`],
    }));
  }
  if (ctx.criteres.tractionsSansAide && semaineTractions(s)) {
    seances = seances.map((x) => (x.id === 'tirage' || (x.id === 'haut-du-corps' && s >= 14) ? { ...x, essaiTractionSansAide: true } : x));
  }
  return seances;
}

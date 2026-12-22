/**
 * Le programme : les séances de chaque semaine du programme (1 à 25), en formule 3 ou 4 séances.
 * Cahier des charges : onglet principal (« Le programme en 25 semaines », « Formule 3 séances »,
 * « Questionnaire de bilan »), onglet Semaine type (cycle 1), onglet Cycle 2, onglets des zones.
 */
import { type Zone, EXERCICES, PRIORITE_ZONES, exercice } from './bibliotheque';

export type Formule = 3 | 4;
export type IdSeance = 'fessiers-a' | 'fessiers-b' | 'haut-du-corps' | 'tirage' | 'poussee' | 'bonus' | 'en-plus';
export type Jour = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche';

export interface Item {
  /** Exercice qui porte la charge (bibliothèque). */
  exo: string;
  series: number;
  /** Dessin à montrer (différent pour les versions lestées). */
  illustration: string;
  /** Version lestée (step-up, bulgare) : jamais au poids du corps. */
  leste: boolean;
  /** Dropset sur la dernière série. */
  dropset: boolean;
  /** Tempo lent (descente 3 s). */
  tempoLent: boolean;
  /** Séries d'approche avant l'exercice, en % de la charge de travail (6 répétitions chacune). */
  approche: number[];
}

export interface Bloc {
  /** Clé stable de l'emplacement (sert aux remplacements et au suivi). */
  emplacement: string;
  /** `exo` : un exercice ; `superset` : 1 série de chaque, sans pause, repos de 90 s après la paire. */
  type: 'exo' | 'superset';
  /** `finisher` : finisher bras des semaines 3-8 (bouton « Passer », 2 répétitions en réserve). */
  role: 'principal' | 'finisher' | 'superset' | 'abdos';
  items: Item[];
}

export interface Seance {
  id: IdSeance;
  nom: string;
  jour: Jour;
  facultative: boolean;
  echauffement: 'fessiers' | 'haut';
  /** Répétitions en réserve visées. */
  reserve: string;
  /** Séance allégée : moitié des séries (arrondie au-dessus) et charges −10 %. */
  allegee: boolean;
  /** Proposer 1 essai de traction sans aide en fin de séance. */
  essaiTractionSansAide: boolean;
  blocs: Bloc[];
  /** Badge « séance ajustée » : une phrase par changement (vide si la séance est celle du plan). */
  ajustements: string[];
}

/** Critères des exos à critère (onglet Cycle 2). Décidés par l'app au début du bloc (planche : à tout moment). */
export interface Criteres {
  /** Planche : 3 × 45 s tenues. */
  plancheLestee: boolean;
  /** Développé haltères : 3 × 10 avec 2 × 8 kg. */
  developpeCoucheBarre: boolean;
  /** Rowing haltère : 3 × 12 avec 10 kg ou plus. */
  rowingBarre: boolean;
  /** Aucune gêne au bas-ventre pendant la planche. */
  rollOut: boolean;
  /** Tractions : 3 × 8 avec l'élastique le plus fin. */
  tractionsSansAide: boolean;
}

export const CRITERES_AUCUN: Criteres = { plancheLestee: false, developpeCoucheBarre: false, rowingBarre: false, rollOut: false, tractionsSansAide: false };

export interface ContexteSemaine {
  /** Semaine du programme, 1 à 25. */
  semaine: number;
  /** Choix « Séances dès la semaine 14 » (sans effet avant la semaine 14). */
  formule: Formule;
  criteres: Criteres;
  /** Questionnaire de la semaine 13 : 1 ou 2 zones (cycle 2). */
  zonesBilan: Zone[];
  /** Récap du dimanche : zones qui gagnent +1 série cette semaine, sur leur premier exercice ⭐. */
  zonesRecap: Zone[];
  /** Semaine légère ou semaine de reprise : séances allégées comme la semaine 13. */
  allegee: boolean;
  /** Pourquoi la semaine est allégée (pour le badge « séance ajustée »). */
  raisonAllegee?: 'legere' | 'reprise';
  /** Exercices « Pas disponible dans ma salle ». */
  indisponibles: string[];
}

export function contexte(semaine: number, partiel: Partial<ContexteSemaine> = {}): ContexteSemaine {
  return { semaine, formule: 4, criteres: CRITERES_AUCUN, zonesBilan: [], zonesRecap: [], allegee: false, indisponibles: [], ...partiel };
}

// ---------------------------------------------------------------------------------------------------------
// Petits constructeurs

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
export function blocCycle2(semaine: number): 1 | 2 | 3 {
  return semaine <= 17 ? 1 : semaine <= 21 ? 2 : 3;
}

/** Tractions les semaines impaires du programme dès la semaine 3, tirage vertical les semaines paires. */
export function semaineTractions(semaine: number): boolean {
  return semaine >= 3 && semaine % 2 === 1;
}

function reserve(semaine: number): string {
  if (semaine <= 2) return '3';
  if (semaine <= 8) return '2';
  if (semaine <= 12) return '1 à 2';
  if (semaine === 13) return '3 à 4';
  return '1 à 2';
}

// Séries d'approche : RDL 40 % puis 80 % ; hip thrust 1 série à environ 60 % ; premier exo du haut du corps 40 % puis 80 %.
const APPROCHE_RDL = [40, 80];
const APPROCHE_HIP_THRUST = [60];
const APPROCHE_HAUT = [40, 80];

// ---------------------------------------------------------------------------------------------------------
// Cycle 1 (semaines 1 à 12 ; la semaine 13 reprend la semaine 12)

function fessiersA1(s: number): Bloc[] {
  if (s <= 2) {
    return [
      seul('fa-etirement', item('rdl-halteres', 2, { approche: APPROCHE_RDL })),
      seul('fa-contraction', item('hip-thrust-machine', 2, { approche: APPROCHE_HIP_THRUST })),
      seul('fa-unilateral', item('step-up-banc-bas', 2)),
      s === 1 ? seul('fa-isolation', item('abduction-machine', 2)) : seul('fa-isolation', item('kickback-poulie', 2)),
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
      seul('fb-isolation', item('abduction-machine', 2)),
    ];
    if (s >= 3) blocs.push(paire('fb-finisher', item('curl-marteau-poulie-corde', 2), item('extension-poulie-un-bras', 2), 'finisher'));
    return [...blocs, gainage];
  }
  if (s <= 8) {
    return [
      seul('fb-etirement', item('squat-machine', 3)),
      seul('fb-contraction', item('kas-glute-bridge', 3, { approche: APPROCHE_HIP_THRUST })),
      seul('fb-unilateral', item('split-squat-bulgare', 2)),
      seul('fb-isolation', item('abduction-machine', 2)),
      paire('fb-finisher', item('curl-marteau-poulie-corde', 2), item('extension-poulie-un-bras', 2), 'finisher'),
      gainage,
    ];
  }
  return [
    seul('fb-etirement', item('presse-pieds-hauts', 3)),
    seul('fb-contraction', item('hip-thrust-machine', 4, { approche: APPROCHE_HIP_THRUST })),
    seul('fb-unilateral', item('split-squat-bulgare', 2)),
    seul('fb-isolation', item('abduction-machine', 3)),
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
    seul('hc-epaisseur', item('rowing-haltere-un-bras', debut ? 2 : 4)),
    seul('hc-cote', item('elevations-laterales-halteres', debut ? 2 : 4)),
    seul('hc-haut-du-dos', item('oiseau-machine', 2)),
    s <= 8
      ? paire('hc-superset-bras', item('curl-incline-halteres', 3), item('extension-haltere-assise', 3))
      : paire('hc-superset-bras', item('curl-pupitre-haltere', 3), item('extension-poulie-corde', 3)),
    ...abdos,
  ];
}

// ---------------------------------------------------------------------------------------------------------
// Cycle 2 (semaines 14 à 25)

function fessiersA2(s: number, formule: Formule): Bloc[] {
  const b = blocCycle2(s);
  const unilateral =
    b === 1 ? item('step-up-banc-bas', 2, { leste: true, illustration: 'step-up-leste' }) : b === 2 ? item('presse-une-jambe', 3) : item('hip-thrust-une-jambe', 3);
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
    b === 2 ? item('rdl-une-jambe', 3) : item('split-squat-bulgare', b === 1 ? 2 : 3, { leste: true, illustration: 'split-squat-bulgare-leste' });
  const blocs = [
    seul('fb-etirement', item(b === 2 ? 'presse-pieds-hauts' : 'squat-machine', 3)),
    seul('fb-contraction', item(b === 2 ? 'hip-thrust-machine' : 'kas-glute-bridge', 4, { approche: APPROCHE_HIP_THRUST })),
    seul('fb-unilateral', unilateral),
    seul('fb-isolation', item('abduction-machine', 3, { dropset: b !== 2 })),
  ];
  if (formule === 3) blocs.push(paire('fb-superset-dos-epaules', item('rowing-haltere-un-bras', 4), item('elevations-laterales-halteres', 4)));
  blocs.push(seul('fb-gainage', item('gainage-lateral', 2), 'abdos'));
  return blocs;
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
  const abdos = b === 1 ? (c.plancheLestee ? 'planche-lestee' : 'planche') : b === 3 && c.rollOut ? 'roll-out-genoux' : 'releve-jambes-allongee';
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
    b === 1 ? ['curl-barre-ez', 'barre-au-front-halteres'] : b === 2 ? ['curl-bayesien-poulie', 'extension-tete-poulie-corde'] : ['curl-marteau-halteres', 'dips-assistes-machine'];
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

// ---------------------------------------------------------------------------------------------------------

function seance(id: IdSeance, jour: Jour, blocs: Bloc[], s: number, o: Partial<Seance> = {}): Seance {
  const noms: Record<IdSeance, string> = {
    'fessiers-a': 'Fessiers A',
    'fessiers-b': 'Fessiers B',
    'haut-du-corps': 'Haut du corps',
    tirage: 'Tirage',
    poussee: 'Poussée',
    bonus: 'Bonus',
    'en-plus': 'Séance en plus',
  };
  const fessiers = id === 'fessiers-a' || id === 'fessiers-b';
  return {
    id,
    nom: noms[id],
    jour,
    facultative: false,
    echauffement: fessiers ? 'fessiers' : 'haut',
    reserve: reserve(s),
    allegee: false,
    essaiTractionSansAide: false,
    blocs,
    ajustements: [],
    ...o,
  };
}

/** Formule réellement appliquée : 3 séances jusqu'à la semaine 13, puis le choix d'Yléna. */
export function formuleEffective(semaine: number, choix: Formule): Formule {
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

// ---------------------------------------------------------------------------------------------------------
// Ajustements : matériel absent, bilan de la semaine 13, récap du dimanche, semaine allégée

/** Nom d'une zone dans une phrase (« insister sur les bras »). */
export const NOM_ZONE: Record<Zone, string> = {
  fessiers: 'les fessiers',
  bras: 'les bras',
  dos: 'le dos',
  epaules: 'les épaules',
  abdos: 'les abdos',
  pecs: 'les pecs',
};

/** Plafond de séries fessiers par séance : 12 au cycle 1, 14 au cycle 2. */
export function plafondFessiers(semaine: number): number {
  return semaine <= 13 ? 12 : 14;
}

function seriesZone(x: Seance, zone: Zone): number {
  return x.blocs.flatMap((b) => b.items).reduce((n, i) => n + (exercice(i.exo).zone === zone ? i.series : 0), 0);
}

function exosDeLaSeance(x: Seance): Set<string> {
  return new Set(x.blocs.flatMap((b) => b.items.map((i) => i.exo)));
}

/**
 * Remplaçant d'un exercice : un exercice qui vise les mêmes muscles, au même emplacement.
 * Incontournable ⭐ : sa variante (hip thrust machine → pont fessier en semaines 1-2, hip thrust barre ensuite).
 * Jamais un exercice déjà présent dans la séance, ni un exercice indisponible.
 */
export function remplacant(exo: string, semaine: number, dejaDansLaSeance: Set<string>, indisponibles: Set<string>): string | null {
  let candidats = exercice(exo).remplacants;
  if (exo === 'hip-thrust-machine') candidats = semaine <= 2 ? ['pont-fessier-au-sol', 'hip-thrust-barre'] : ['hip-thrust-barre', 'pont-fessier-au-sol'];
  const vus = new Set<string>([exo]);
  const file = [...candidats];
  while (file.length > 0) {
    const c = file.shift() as string;
    if (vus.has(c)) continue;
    vus.add(c);
    if (!indisponibles.has(c) && !dejaDansLaSeance.has(c)) return c;
    file.push(...exercice(c).remplacants); // remplaçant du remplaçant, si besoin
  }
  // En dernier recours : un exercice de la même zone qui vise un même muscle principal.
  const e = exercice(exo);
  const autre = EXERCICES.find(
    (x) => x.id !== exo && x.zone === e.zone && x.muscles.some((m) => e.muscles.includes(m)) && !indisponibles.has(x.id) && !dejaDansLaSeance.has(x.id),
  );
  return autre ? autre.id : null;
}

function appliquerIndisponibles(seances: Seance[], ctx: ContexteSemaine): Seance[] {
  const indispo = new Set(ctx.indisponibles);
  if (indispo.size === 0) return seances;
  return seances.map((x) => {
    const presents = exosDeLaSeance(x);
    const ajust: string[] = [];
    const blocs = x.blocs
      .map((b) => {
        const items = b.items.flatMap((i) => {
          if (!indispo.has(i.exo)) return [i];
          const r = remplacant(i.exo, ctx.semaine, presents, indispo);
          if (r === null) {
            // Plus aucun exercice possible pour ces muscles : l'exercice n'est plus jamais proposé.
            ajust.push(`${exercice(i.exo).nom} retiré : pas disponible dans ta salle.`);
            return [];
          }
          presents.add(r);
          ajust.push(`${exercice(r).nom} remplace ${exercice(i.exo).nom}, pas disponible dans ta salle.`);
          return [{ ...i, exo: r, illustration: r, leste: false }];
        });
        return { ...b, type: items.length === 2 ? b.type : ('exo' as const), items };
      })
      .filter((b) => b.items.length > 0);
    return { ...x, blocs, ajustements: [...x.ajustements, ...ajust] };
  });
}

/** Ajoute 1 série au premier exercice ⭐ de la zone (dans l'ordre de la semaine) qui peut la recevoir. */
function ajouterSerie(seances: Seance[], zone: Zone, nb: number, ctx: ContexteSemaine, dejaServis: Set<string>, retirer: boolean, raison: string): { seances: Seance[]; servies: string[] } {
  const res = seances.map((x) => ({ ...x, blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i })) })) }));
  const servies: string[] = [];
  for (const x of res) {
    for (const b of x.blocs) {
      for (const i of b.items) {
        if (servies.length >= nb) return { seances: res, servies };
        const e = exercice(i.exo);
        if (e.zone !== zone || !e.incontournable || dejaServis.has(i.exo)) continue;
        if (zone === 'fessiers' && seriesZone(x, 'fessiers') + 1 > plafondFessiers(ctx.semaine)) continue;
        i.series += 1;
        x.ajustements = [...x.ajustements, `+1 série de ${e.nom} : ${raison}.`];
        servies.push(i.exo);
        dejaServis.add(i.exo);
        // Bilan : pour garder la durée, 1 série de moins à la zone la moins prioritaire de la séance.
        if (retirer) retirerUneSerie(x, zone);
      }
    }
  }
  return { seances: res, servies };
}

function retirerUneSerie(x: Seance, zoneAjoutee: Zone): void {
  const rang = (z: Zone) => PRIORITE_ZONES.indexOf(z);
  const candidats = x.blocs
    .filter((b) => b.type === 'exo') // jamais dans un superset, pour garder les paires égales
    .flatMap((b) => b.items)
    .filter((i) => rang(exercice(i.exo).zone) > rang(zoneAjoutee) && i.series >= 2)
    .sort((a, b) => rang(exercice(b.exo).zone) - rang(exercice(a.exo).zone) || b.series - a.series);
  const c = candidats[0];
  if (c) c.series -= 1;
}

function allegerSeance(x: Seance): Seance {
  return {
    ...x,
    allegee: true,
    reserve: reserve(13),
    blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i, series: Math.ceil(i.series / 2), dropset: false })) })),
  };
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
    for (const z of ctx.zonesBilan.slice(0, 2)) seances = ajouterSerie(seances, z, 2, ctx, servis, true, `tu as choisi d'insister sur ${NOM_ZONE[z]}`).seances;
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
    const pourquoi =
      s === 13 ? 'Semaine de transition' : ctx.raisonAllegee === 'reprise' ? 'Reprise en douceur' : 'Semaine légère';
    seances = seances.map((x) => ({ ...allegerSeance(x), ajustements: [...x.ajustements, `${pourquoi} : moitié des séries, charges un peu plus légères.`] }));
  }
  if (ctx.criteres.tractionsSansAide && semaineTractions(s)) {
    seances = seances.map((x) => (x.id === 'tirage' || (x.id === 'haut-du-corps' && s >= 14) ? { ...x, essaiTractionSansAide: true } : x));
  }
  return seances;
}

// ---------------------------------------------------------------------------------------------------------
// Échauffements (onglets Zone fessiers et Zone épaules)

export interface EtapeEchauffement {
  illustration: string;
  nom: string;
  dose: string;
  /** Durée en secondes pour les étapes chronométrées. */
  chrono: number | null;
}

export const ECHAUFFEMENT_FESSIERS: readonly EtapeEchauffement[] = [
  { illustration: 'echauf-montee-jambe-mur', nom: 'Montée de jambe tendue, assise dos au mur', dose: '10 par jambe', chrono: null },
  { illustration: 'echauf-90-90-genoux-dresses', nom: 'Passage 90/90 vers genoux dressés', dose: '5 par côté, tenir 3 s en haut', chrono: null },
  { illustration: 'echauf-90-90-jambe-arriere', nom: 'Levé de la jambe arrière en position 90/90', dose: '10 par côté', chrono: null },
  { illustration: 'echauf-rock-back', nom: 'Rock back adducteurs', dose: '10 par côté', chrono: null },
  { illustration: 'echauf-papillon-leste', nom: 'Papillon lesté', dose: '45 s', chrono: 45 },
  { illustration: 'echauf-passage-jambe-halteres', nom: 'Passage de jambe tendue par-dessus deux haltères', dose: '5 par jambe', chrono: null },
  { illustration: 'echauf-pont-fessier', nom: 'Pont fessier au poids du corps', dose: '15', chrono: null },
];

export const ECHAUFFEMENT_HAUT: readonly EtapeEchauffement[] = [
  { illustration: 'echauf-cercles-bras', nom: 'Cercles de bras et de poignets', dose: '20 s', chrono: 20 },
  { illustration: 'echauf-rotation-buste-4-pattes', nom: 'Rotation du buste à quatre pattes, main derrière la tête', dose: '8 par côté', chrono: null },
  { illustration: 'echauf-pompes-scapulaires', nom: 'Pompes scapulaires, mains sur un banc', dose: '10', chrono: null },
  { illustration: 'echauf-ecartes-elastique', nom: "Écartés à l'élastique, bras tendus", dose: '15', chrono: null },
  { illustration: 'echauf-rotations-externes', nom: "Rotations externes à l'élastique, coude collé au corps", dose: '12 par bras', chrono: null },
  { illustration: 'echauf-tirage-haut-elastique', nom: "Tirage haut à l'élastique vers le visage", dose: '12', chrono: null },
  { illustration: 'echauf-bird-dog', nom: 'Bird dog', dose: '5 par côté', chrono: null },
];

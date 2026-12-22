/**
 * La bibliothèque : 76 exercices (onglets Zone fessiers, bras, dos, épaules, abdos, pecs ; noms officiels de
 * l'onglet Consignes). L'identifiant de chaque exercice est celui de son dessin (dossier `illustrations/`).
 * « Lesté » désigne le même exercice avec des haltères en main : step-up lesté et split squat bulgare lesté
 * partagent la charge du step-up et du bulgare (seul le dessin change).
 */
import type { Equipement } from './charges';
import type { Grammes } from './materiel';
import type { RegleExo } from './progression';

export type Zone = 'fessiers' | 'bras' | 'dos' | 'epaules' | 'abdos' | 'pecs';

/** Muscles comptés pour la silhouette (une série compte 1 pour chaque muscle principal). */
export type Muscle = 'fessiers' | 'quadriceps' | 'ischios' | 'biceps' | 'triceps' | 'dos' | 'arriereEpaule' | 'epaules' | 'pecs' | 'abdos';

/** Ordre de priorité des zones (profil d'Yléna) : du plus prioritaire au moins prioritaire. */
export const PRIORITE_ZONES: readonly Zone[] = ['fessiers', 'bras', 'dos', 'epaules', 'abdos', 'pecs'];

export interface Exercice {
  id: string;
  /** Nom officiel (onglet Consignes). */
  nom: string;
  zone: Zone;
  equipement: Equipement;
  /** Séries de la bibliothèque (le plan de chaque séance fait foi). */
  series: [number, number];
  bas: number;
  haut: number;
  unite: 'reps' | 'secondes';
  /** Répétitions comptées par jambe, par bras ou par côté. */
  cote: 'aucun' | 'jambe' | 'bras' | 'cote';
  /** Repos en secondes (borne haute quand la bibliothèque donne une plage). */
  repos: number;
  /** ⭐ */
  incontournable: boolean;
  incrementLarge: boolean;
  depassementLarge: boolean;
  grosExo: boolean;
  muscles: Muscle[];
  /** Remplaçants proposés par « Remplacer », dans l'ordre. */
  remplacants: string[];
  /** Cycle 2 : dernière série jusqu'à 0-1 répétition en réserve. */
  zeroUnEnReserve: boolean;
  statut: 'plan' | 'remplacant' | 'plusTard' | 'horsPlan';
  /** Identifiant du dessin. */
  illustration: string;
}

const kg = (x: number): Grammes => Math.round(x * 1000);
const H1 = (depart: number): Equipement => ({ type: 'halteres', nb: 1, depart: kg(depart) });
const H2 = (depart: number): Equipement => ({ type: 'halteres', nb: 2, depart: kg(depart) });
const MACHINE = (machine: string): Equipement => ({ type: 'machine', machine });
const POULIE: Equipement = { type: 'machine', machine: 'poulie' };
const BARRE: Equipement = { type: 'barre', barre: 'droite' };
const BARRE_EZ: Equipement = { type: 'barre', barre: 'ez' };
const CORPS = (lest: { nb: 1 | 2; kg: number } | null): Equipement => ({ type: 'corps', lestInitial: lest ? { nb: lest.nb, g: kg(lest.kg) } : null });

type Def = Omit<Exercice, 'incrementLarge' | 'depassementLarge' | 'grosExo' | 'unite' | 'cote' | 'incontournable' | 'remplacants' | 'zeroUnEnReserve' | 'statut' | 'illustration'> &
  Partial<Pick<Exercice, 'unite' | 'cote' | 'incontournable' | 'remplacants' | 'zeroUnEnReserve' | 'statut' | 'illustration'>>;

/**
 * Fourchette large (+2 répétitions par séance) : bras (sauf dips, 8-12), élévations latérales, oiseau.
 * Dépassement large (+5 au-dessus du haut dans le cas 10-25 %) : les mêmes, plus les abductions.
 * Gros exercice (+2 pas en séance test) : RDL, hip thrust, KAS glute bridge, squats, presses.
 */
function exo(d: Def, opts: { large?: boolean; abduction?: boolean; gros?: boolean } = {}): Exercice {
  return {
    unite: 'reps',
    cote: 'aucun',
    incontournable: false,
    remplacants: [],
    zeroUnEnReserve: false,
    statut: 'plan',
    illustration: d.id,
    ...d,
    incrementLarge: opts.large ?? false,
    depassementLarge: (opts.large ?? false) || (opts.abduction ?? false),
    grosExo: opts.gros ?? false,
  };
}

export const EXERCICES: readonly Exercice[] = [
  // ============================== FESSIERS (20) ==============================
  exo({ id: 'rdl-halteres', nom: 'RDL haltères', zone: 'fessiers', equipement: H2(2), series: [3, 3], bas: 10, haut: 12, repos: 120, incontournable: true, muscles: ['fessiers', 'ischios'], remplacants: ['extension-45-fessiers'] }, { gros: true }),
  exo({ id: 'squat-gobelet', nom: 'Squat gobelet', zone: 'fessiers', equipement: CORPS({ nb: 1, kg: 4 }), series: [3, 3], bas: 10, haut: 12, repos: 120, muscles: ['fessiers', 'quadriceps'], remplacants: ['squat-machine'] }, { gros: true }),
  exo({ id: 'squat-machine', nom: 'Squat machine', zone: 'fessiers', equipement: MACHINE('squat-machine'), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['fessiers', 'quadriceps'], remplacants: ['presse-pieds-hauts', 'squat-gobelet'] }, { gros: true }),
  exo({ id: 'presse-pieds-hauts', nom: 'Presse pieds hauts', zone: 'fessiers', equipement: MACHINE('presse'), series: [3, 3], bas: 10, haut: 15, repos: 120, muscles: ['fessiers', 'quadriceps'], remplacants: ['squat-machine', 'squat-gobelet'] }, { gros: true }),
  exo({ id: 'hip-thrust-barre', nom: 'Hip thrust barre', zone: 'fessiers', equipement: BARRE, series: [3, 3], bas: 8, haut: 12, repos: 120, incontournable: true, muscles: ['fessiers'], remplacants: ['hip-thrust-machine', 'extension-45-fessiers'] }, { gros: true }),
  exo({ id: 'hip-thrust-machine', nom: 'Hip thrust machine', zone: 'fessiers', equipement: MACHINE('hip-thrust-machine'), series: [3, 3], bas: 10, haut: 12, repos: 120, incontournable: true, muscles: ['fessiers'], remplacants: ['hip-thrust-barre', 'pont-fessier-au-sol'] }, { gros: true }),
  exo({ id: 'pont-fessier-au-sol', nom: 'Pont fessier au sol', zone: 'fessiers', equipement: CORPS({ nb: 1, kg: 4 }), series: [3, 3], bas: 12, haut: 15, repos: 90, muscles: ['fessiers'], remplacants: ['hip-thrust-machine'] }),
  exo({ id: 'kas-glute-bridge', nom: 'KAS glute bridge', zone: 'fessiers', equipement: BARRE, series: [3, 3], bas: 10, haut: 15, repos: 90, incontournable: true, muscles: ['fessiers'], remplacants: ['hip-thrust-machine', 'hip-thrust-barre'] }, { gros: true }),
  exo({ id: 'step-up-banc-bas', nom: 'Step-up sur banc bas', zone: 'fessiers', equipement: CORPS({ nb: 2, kg: 1 }), series: [3, 3], bas: 10, haut: 10, cote: 'jambe', repos: 90, muscles: ['fessiers', 'quadriceps'], remplacants: ['fentes-arriere'] }),
  exo({ id: 'fentes-arriere', nom: 'Fentes arrière', zone: 'fessiers', equipement: CORPS({ nb: 2, kg: 1 }), series: [3, 3], bas: 10, haut: 10, cote: 'jambe', repos: 90, muscles: ['fessiers', 'quadriceps'], remplacants: ['step-up-banc-bas'] }),
  exo({ id: 'presse-une-jambe', nom: 'Presse une jambe', zone: 'fessiers', equipement: MACHINE('presse'), series: [3, 3], bas: 10, haut: 12, cote: 'jambe', repos: 90, muscles: ['fessiers', 'quadriceps'], remplacants: ['split-squat-bulgare', 'step-up-banc-bas'] }, { gros: true }),
  exo({ id: 'split-squat-bulgare', nom: 'Split squat bulgare', zone: 'fessiers', equipement: CORPS({ nb: 2, kg: 1 }), series: [3, 3], bas: 8, haut: 12, cote: 'jambe', repos: 90, muscles: ['fessiers', 'quadriceps'], remplacants: ['fentes-arriere', 'step-up-banc-bas'] }, { gros: true }),
  exo({ id: 'abduction-machine', nom: 'Abduction machine', zone: 'fessiers', equipement: MACHINE('abduction'), series: [3, 3], bas: 15, haut: 20, repos: 90, incontournable: true, muscles: ['fessiers'], remplacants: ['abduction-couchee-cote'], zeroUnEnReserve: true }, { abduction: true }),
  exo({ id: 'kickback-poulie', nom: 'Kickback poulie', zone: 'fessiers', equipement: POULIE, series: [3, 3], bas: 12, haut: 15, cote: 'jambe', repos: 60, muscles: ['fessiers'], remplacants: ['extension-hanche-machine'], zeroUnEnReserve: true }),
  exo({ id: 'extension-hanche-machine', nom: 'Extension de hanche machine', zone: 'fessiers', equipement: MACHINE('extension-hanche'), series: [3, 3], bas: 12, haut: 15, repos: 60, muscles: ['fessiers'], remplacants: ['kickback-poulie'], zeroUnEnReserve: true }),
  exo({ id: 'extension-45-fessiers', nom: 'Extension 45° orientée fessiers', zone: 'fessiers', equipement: CORPS(null), series: [3, 3], bas: 10, haut: 15, repos: 90, muscles: ['fessiers'], remplacants: [], statut: 'remplacant' }),
  exo({ id: 'abduction-couchee-cote', nom: 'Abduction couchée sur le côté', zone: 'fessiers', equipement: CORPS(null), series: [2, 2], bas: 15, haut: 20, cote: 'jambe', repos: 60, muscles: ['fessiers'], remplacants: [], statut: 'remplacant' }, { abduction: true }),
  exo({ id: 'rdl-une-jambe', nom: 'RDL une jambe', zone: 'fessiers', equipement: H1(1), series: [3, 3], bas: 8, haut: 10, cote: 'jambe', repos: 90, muscles: ['fessiers', 'ischios'], remplacants: ['rdl-halteres'], statut: 'plusTard' }, { gros: true }),
  exo({ id: 'hip-thrust-une-jambe', nom: 'Hip thrust une jambe', zone: 'fessiers', equipement: CORPS({ nb: 1, kg: 4 }), series: [3, 3], bas: 10, haut: 10, cote: 'jambe', repos: 90, muscles: ['fessiers'], remplacants: ['hip-thrust-machine'], statut: 'plusTard' }, { gros: true }),
  exo({ id: 'leg-curl', nom: 'Leg curl (facultatif)', zone: 'fessiers', equipement: MACHINE('leg-curl'), series: [3, 3], bas: 10, haut: 15, repos: 60, muscles: ['ischios'], statut: 'horsPlan' }),

  // ================================ BRAS (14) ================================
  exo({ id: 'curl-incline-halteres', nom: 'Curl incliné haltères', zone: 'bras', equipement: H2(1), series: [3, 3], bas: 10, haut: 20, repos: 90, incontournable: true, muscles: ['biceps'], remplacants: ['curl-bayesien-poulie'] }, { large: true }),
  exo({ id: 'curl-pupitre-haltere', nom: 'Curl pupitre haltère', zone: 'bras', equipement: H1(1), series: [2, 3], bas: 10, haut: 20, repos: 90, incontournable: true, muscles: ['biceps'], remplacants: ['curl-poulie-basse'] }, { large: true }),
  exo({ id: 'curl-marteau-poulie-corde', nom: 'Curl marteau poulie corde', zone: 'bras', equipement: POULIE, series: [2, 2], bas: 10, haut: 20, repos: 60, muscles: ['biceps'], remplacants: ['curl-marteau-halteres'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'curl-marteau-halteres', nom: 'Curl marteau haltères', zone: 'bras', equipement: H2(2), series: [3, 3], bas: 10, haut: 20, repos: 90, muscles: ['biceps'], remplacants: ['curl-marteau-poulie-corde'] }, { large: true }),
  exo({ id: 'curl-poulie-basse', nom: 'Curl poulie basse', zone: 'bras', equipement: POULIE, series: [3, 3], bas: 10, haut: 20, repos: 60, muscles: ['biceps'], remplacants: ['curl-marteau-halteres'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'curl-barre-ez', nom: 'Curl barre EZ', zone: 'bras', equipement: BARRE_EZ, series: [3, 3], bas: 10, haut: 15, repos: 90, muscles: ['biceps'], remplacants: ['curl-poulie-basse'] }, { large: true }),
  exo({ id: 'curl-bayesien-poulie', nom: 'Curl bayésien poulie', zone: 'bras', equipement: POULIE, series: [3, 3], bas: 10, haut: 15, cote: 'bras', repos: 60, muscles: ['biceps'], remplacants: ['curl-incline-halteres'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'extension-haltere-assise', nom: 'Extension haltère assise au-dessus de la tête', zone: 'bras', equipement: H1(2), series: [3, 3], bas: 10, haut: 20, repos: 90, incontournable: true, muscles: ['triceps'], remplacants: ['extension-tete-poulie-corde'] }, { large: true }),
  exo({ id: 'extension-poulie-corde', nom: 'Extension poulie corde', zone: 'bras', equipement: POULIE, series: [2, 3], bas: 10, haut: 20, repos: 90, incontournable: true, muscles: ['triceps'], remplacants: ['extension-poulie-un-bras'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'extension-poulie-un-bras', nom: 'Extension poulie un bras', zone: 'bras', equipement: POULIE, series: [2, 2], bas: 12, haut: 20, cote: 'bras', repos: 60, muscles: ['triceps'], remplacants: ['extension-poulie-corde'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'barre-au-front-halteres', nom: 'Barre au front haltères', zone: 'bras', equipement: H2(1), series: [3, 3], bas: 10, haut: 15, repos: 90, muscles: ['triceps'], remplacants: ['extension-poulie-corde'] }, { large: true }),
  exo({ id: 'kickback-triceps-poulie', nom: 'Kickback triceps poulie', zone: 'bras', equipement: POULIE, series: [3, 3], bas: 12, haut: 20, cote: 'bras', repos: 60, muscles: ['triceps'], remplacants: ['extension-poulie-un-bras'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'extension-tete-poulie-corde', nom: 'Extension au-dessus de la tête, poulie corde', zone: 'bras', equipement: POULIE, series: [3, 3], bas: 10, haut: 20, repos: 90, muscles: ['triceps'], remplacants: ['extension-haltere-assise'], statut: 'remplacant', zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'dips-assistes-machine', nom: 'Dips assistés machine', zone: 'bras', equipement: MACHINE('dips-assistes'), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['triceps', 'pecs'], remplacants: ['kickback-triceps-poulie'] }),

  // ================================= DOS (12) ================================
  exo({ id: 'tirage-vertical', nom: 'Tirage vertical', zone: 'dos', equipement: POULIE, series: [3, 4], bas: 8, haut: 12, repos: 120, incontournable: true, muscles: ['dos'], remplacants: ['tirage-vertical-prise-neutre', 'tirage-machine-prise-large'] }),
  exo({ id: 'tractions-elastique', nom: "Tractions à l'élastique", zone: 'dos', equipement: { type: 'elastique' }, series: [3, 4], bas: 6, haut: 10, repos: 120, incontournable: true, muscles: ['dos'], remplacants: ['tirage-vertical', 'tractions-assistees-machine'] }),
  exo({ id: 'rowing-haltere-un-bras', nom: 'Rowing haltère un bras', zone: 'dos', equipement: H1(2), series: [3, 4], bas: 8, haut: 12, cote: 'bras', repos: 90, incontournable: true, muscles: ['dos'], remplacants: ['rowing-assis-poulie'] }),
  exo({ id: 'oiseau-machine', nom: 'Oiseau machine', zone: 'dos', equipement: MACHINE('oiseau'), series: [2, 3], bas: 12, haut: 20, repos: 60, incontournable: true, muscles: ['arriereEpaule'], remplacants: ['face-pull-poulie-corde'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'pull-over-poulie', nom: 'Pull-over poulie', zone: 'dos', equipement: POULIE, series: [3, 3], bas: 10, haut: 15, repos: 90, muscles: ['dos'], remplacants: [], statut: 'horsPlan' }),
  exo({ id: 'tractions-assistees-machine', nom: 'Tractions assistées machine', zone: 'dos', equipement: MACHINE('tractions-assistees'), series: [3, 3], bas: 6, haut: 10, repos: 120, muscles: ['dos'], remplacants: ['tirage-vertical'], statut: 'remplacant' }),
  exo({ id: 'tirage-vertical-prise-neutre', nom: 'Tirage vertical prise neutre serrée', zone: 'dos', equipement: POULIE, series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['dos'], remplacants: ['tirage-vertical'], statut: 'remplacant' }),
  exo({ id: 'rowing-assis-poulie', nom: 'Rowing assis poulie', zone: 'dos', equipement: POULIE, series: [3, 3], bas: 8, haut: 12, repos: 90, muscles: ['dos'], remplacants: ['rowing-haltere-un-bras'], statut: 'remplacant' }),
  exo({ id: 'face-pull-poulie-corde', nom: 'Face pull poulie corde', zone: 'dos', equipement: POULIE, series: [3, 3], bas: 12, haut: 20, repos: 60, muscles: ['arriereEpaule'], remplacants: ['oiseau-machine'], statut: 'remplacant' }),
  exo({ id: 'rowing-poulie-un-bras', nom: 'Rowing poulie un bras', zone: 'dos', equipement: POULIE, series: [3, 3], bas: 10, haut: 12, cote: 'bras', repos: 90, muscles: ['dos'], remplacants: ['rowing-assis-poulie'], statut: 'plusTard' }),
  exo({ id: 'tirage-machine-prise-large', nom: 'Tirage machine prise large', zone: 'dos', equipement: MACHINE('tirage-machine'), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['dos'], remplacants: ['tirage-vertical'], statut: 'plusTard' }),
  exo({ id: 'rowing-barre-buste-penche', nom: 'Rowing barre buste penché', zone: 'dos', equipement: BARRE, series: [3, 3], bas: 8, haut: 10, repos: 120, muscles: ['dos'], remplacants: ['tirage-machine-prise-large'], statut: 'plusTard' }),

  // ============================== ÉPAULES (9) ================================
  exo({ id: 'elevations-laterales-halteres', nom: 'Élévations latérales haltères', zone: 'epaules', equipement: H2(1), series: [2, 4], bas: 10, haut: 20, repos: 90, incontournable: true, muscles: ['epaules'], remplacants: ['elevations-laterales-machine', 'elevations-laterales-poulie'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'developpe-epaules-halteres-assis', nom: 'Développé épaules haltères assis', zone: 'epaules', equipement: H2(2), series: [3, 3], bas: 8, haut: 12, repos: 120, incontournable: true, muscles: ['epaules'], remplacants: ['developpe-epaules-machine'] }),
  exo({ id: 'elevations-laterales-poulie', nom: 'Élévations latérales poulie, un bras', zone: 'epaules', equipement: POULIE, series: [3, 3], bas: 12, haut: 20, cote: 'bras', repos: 60, muscles: ['epaules'], remplacants: ['elevations-laterales-machine'], zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'elevations-laterales-machine', nom: 'Élévations latérales machine', zone: 'epaules', equipement: MACHINE('elevations-laterales'), series: [3, 3], bas: 12, haut: 20, repos: 60, muscles: ['epaules'], remplacants: ['elevations-laterales-poulie'], statut: 'remplacant', zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'developpe-epaules-machine', nom: 'Développé épaules machine', zone: 'epaules', equipement: MACHINE('developpe-epaules'), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['epaules'], remplacants: ['developpe-epaules-halteres-assis'], statut: 'remplacant' }),
  exo({ id: 'developpe-militaire-barre', nom: 'Développé militaire barre', zone: 'epaules', equipement: BARRE, series: [3, 3], bas: 8, haut: 10, repos: 120, muscles: ['epaules'], statut: 'horsPlan' }),
  exo({ id: 'developpe-arnold', nom: 'Développé Arnold', zone: 'epaules', equipement: H2(1), series: [3, 3], bas: 10, haut: 12, repos: 120, muscles: ['epaules'], remplacants: ['developpe-epaules-halteres-assis', 'developpe-epaules-machine'], statut: 'plusTard' }),
  exo({ id: 'elevation-laterale-penchee', nom: 'Élévation latérale penchée, un bras', zone: 'epaules', equipement: H1(1), series: [3, 3], bas: 10, haut: 15, cote: 'bras', repos: 60, muscles: ['epaules'], remplacants: ['elevations-laterales-poulie'], statut: 'plusTard', zeroUnEnReserve: true }, { large: true }),
  exo({ id: 'pompes-pike', nom: 'Pompes pike, puis pompes hindoues', zone: 'epaules', equipement: CORPS(null), series: [3, 3], bas: 6, haut: 10, repos: 120, muscles: ['epaules'], statut: 'horsPlan' }),

  // ================================ PECS (9) ==================================
  exo({ id: 'chest-press-machine', nom: 'Chest press machine', zone: 'pecs', equipement: MACHINE('chest-press'), series: [2, 3], bas: 8, haut: 12, repos: 120, incontournable: true, muscles: ['pecs'], remplacants: ['developpe-couche-halteres', 'pompes-inclinees'] }),
  exo({ id: 'developpe-incline-halteres', nom: 'Développé incliné haltères', zone: 'pecs', equipement: H2(2), series: [3, 3], bas: 8, haut: 12, repos: 120, incontournable: true, muscles: ['pecs'], remplacants: ['developpe-incline-machine', 'pompes-inclinees'] }),
  exo({ id: 'developpe-couche-halteres', nom: 'Développé couché haltères', zone: 'pecs', equipement: H2(2), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['pecs'], remplacants: ['chest-press-machine'], statut: 'remplacant' }),
  exo({ id: 'developpe-incline-machine', nom: 'Développé incliné machine', zone: 'pecs', equipement: MACHINE('developpe-incline'), series: [3, 3], bas: 8, haut: 12, repos: 120, muscles: ['pecs'], remplacants: ['developpe-incline-halteres'], statut: 'remplacant' }),
  exo({ id: 'pompes-inclinees', nom: 'Pompes inclinées', zone: 'pecs', equipement: CORPS(null), series: [3, 3], bas: 8, haut: 15, repos: 90, muscles: ['pecs'], remplacants: [], statut: 'remplacant' }),
  exo({ id: 'ecarte-poulie-bas-haut', nom: 'Écarté poulie, de bas en haut', zone: 'pecs', equipement: POULIE, series: [3, 3], bas: 12, haut: 15, repos: 90, muscles: ['pecs'], remplacants: ['pec-deck'], statut: 'plusTard' }),
  exo({ id: 'pec-deck', nom: 'Pec deck', zone: 'pecs', equipement: MACHINE('pec-deck'), series: [3, 3], bas: 12, haut: 15, repos: 90, muscles: ['pecs'], remplacants: ['ecarte-poulie-bas-haut'], statut: 'remplacant' }),
  exo({ id: 'developpe-couche-barre', nom: 'Développé couché barre', zone: 'pecs', equipement: BARRE, series: [3, 3], bas: 8, haut: 10, repos: 120, muscles: ['pecs'], remplacants: ['developpe-couche-halteres'], statut: 'plusTard' }),
  exo({ id: 'pompes-au-sol', nom: 'Pompes au sol', zone: 'pecs', equipement: CORPS(null), series: [3, 3], bas: 6, haut: 12, repos: 90, muscles: ['pecs'], remplacants: ['pompes-inclinees'], statut: 'remplacant' }),

  // =============================== ABDOS (12) =================================
  exo({ id: 'dead-bug', nom: 'Dead bug', zone: 'abdos', equipement: CORPS({ nb: 1, kg: 1 }), series: [1, 2], bas: 8, haut: 12, cote: 'cote', repos: 60, incontournable: true, muscles: ['abdos'], remplacants: ['bird-dog'] }),
  exo({ id: 'gainage-lateral', nom: 'Gainage latéral', zone: 'abdos', equipement: CORPS(null), series: [2, 2], bas: 20, haut: 40, unite: 'secondes', cote: 'cote', repos: 60, incontournable: true, muscles: ['abdos'], remplacants: ['gainage-lateral-genoux'] }),
  exo({ id: 'pallof-press-poulie', nom: 'Pallof press poulie', zone: 'abdos', equipement: POULIE, series: [1, 1], bas: 10, haut: 12, cote: 'cote', repos: 60, incontournable: true, muscles: ['abdos'], remplacants: ['pallof-press-elastique'] }),
  exo({ id: 'crunch-poulie', nom: 'Crunch poulie ou machine', zone: 'abdos', equipement: POULIE, series: [1, 2], bas: 10, haut: 15, repos: 90, muscles: ['abdos'], remplacants: ['releve-jambes-allongee', 'dead-bug'] }),
  exo({ id: 'planche', nom: 'Planche', zone: 'abdos', equipement: CORPS(null), series: [3, 3], bas: 20, haut: 45, unite: 'secondes', repos: 60, muscles: ['abdos'], remplacants: ['dead-bug'] }),
  exo({ id: 'planche-lestee', nom: 'Planche lestée', zone: 'abdos', equipement: { type: 'liste', valeurs: [kg(2.5), kg(5)] }, series: [3, 3], bas: 20, haut: 40, unite: 'secondes', repos: 60, muscles: ['abdos'], remplacants: ['planche'], statut: 'plusTard' }),
  exo({ id: 'gainage-banane', nom: 'Gainage banane', zone: 'abdos', equipement: CORPS(null), series: [3, 3], bas: 15, haut: 30, unite: 'secondes', repos: 60, muscles: ['abdos'], remplacants: ['dead-bug'] }),
  exo({ id: 'bird-dog', nom: 'Bird dog', zone: 'abdos', equipement: CORPS(null), series: [2, 2], bas: 6, haut: 10, cote: 'cote', repos: 60, muscles: ['abdos'], remplacants: ['dead-bug'], statut: 'remplacant' }),
  exo({ id: 'pallof-press-elastique', nom: "Pallof press à l'élastique", zone: 'abdos', equipement: CORPS(null), series: [2, 2], bas: 10, haut: 12, cote: 'cote', repos: 60, muscles: ['abdos'], remplacants: ['pallof-press-poulie'], statut: 'remplacant' }),
  exo({ id: 'gainage-lateral-genoux', nom: 'Gainage latéral sur les genoux', zone: 'abdos', equipement: CORPS(null), series: [2, 2], bas: 20, haut: 30, unite: 'secondes', cote: 'cote', repos: 60, muscles: ['abdos'], remplacants: ['gainage-lateral'], statut: 'remplacant' }),
  exo({ id: 'releve-jambes-allongee', nom: 'Relevé de jambes allongée', zone: 'abdos', equipement: CORPS(null), series: [3, 3], bas: 10, haut: 15, repos: 60, muscles: ['abdos'], remplacants: ['crunch-poulie'], statut: 'plusTard' }),
  exo({ id: 'roll-out-genoux', nom: 'Roll-out à genoux', zone: 'abdos', equipement: CORPS(null), series: [3, 3], bas: 6, haut: 10, repos: 90, muscles: ['abdos'], remplacants: ['releve-jambes-allongee'], statut: 'plusTard' }),
];

const PAR_ID = new Map(EXERCICES.map((e) => [e.id, e]));

export function exercice(id: string): Exercice {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(`exercice inconnu : ${id}`);
  return e;
}

export function existe(id: string): boolean {
  return PAR_ID.has(id);
}

/**
 * Règle de progression d'un exercice pour une semaine du programme.
 * Dos et pecs : 10-12 en semaines 1-2, puis la fourchette de la bibliothèque (8-12).
 */
export function regle(id: string, semaine: number): RegleExo {
  const e = exercice(id);
  let { bas, haut } = e;
  if (semaine <= 2 && (e.zone === 'dos' || e.zone === 'pecs') && e.unite === 'reps' && bas === 8 && haut === 12) {
    bas = 10;
    haut = 12;
  }
  return {
    id: e.id,
    equipement: e.equipement,
    bas,
    haut,
    unite: e.unite,
    incrementLarge: e.incrementLarge,
    depassementLarge: e.depassementLarge,
    grosExo: e.grosExo,
  };
}

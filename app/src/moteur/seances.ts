/** Ce qu'est une séance : exercices, blocs, et ce qui la fait varier (semaine, formule, critères). */
import { type Zone, exercice } from './bibliotheque';

export type Formule = 3 | 4;

export type IdSeance = 'fessiers-a' | 'fessiers-b' | 'haut-du-corps' | 'tirage' | 'poussee' | 'bonus' | 'en-plus';

export const NOM_SEANCE: Record<IdSeance, string> = {
  'fessiers-a': 'Fessiers A',
  'fessiers-b': 'Fessiers B',
  'haut-du-corps': 'Haut du corps',
  tirage: 'Tirage',
  poussee: 'Poussée',
  bonus: 'Bonus',
  'en-plus': 'Séance en plus',
};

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
  /** `exo` : un exercice ; `superset` : 1 série de chaque, sans pause, repos après la paire (le plus long des deux). */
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

export const CRITERES_AUCUN: Criteres = {
  plancheLestee: false,
  developpeCoucheBarre: false,
  rowingBarre: false,
  rollOut: false,
  tractionsSansAide: false,
};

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

export function contexteSemaine(semaine: number, partiel: Partial<ContexteSemaine> = {}): ContexteSemaine {
  return { semaine, formule: 4, criteres: CRITERES_AUCUN, zonesBilan: [], zonesRecap: [], allegee: false, indisponibles: [], ...partiel };
}

export function reserve(semaine: number): string {
  if (semaine <= 2) return '3';
  if (semaine <= 8) return '2';
  if (semaine <= 12) return '1 à 2';
  if (semaine === 13) return '3 à 4';
  return '1 à 2';
}
/** « Dos · Bras · Épaules · Pecs · Abdos » : les zones de la séance, dans l'ordre où elles arrivent. */
export function zonesDeLaSeance(s: Seance): Zone[] {
  const res: Zone[] = [];
  for (const b of s.blocs)
    for (const i of b.items) {
      const z = exercice(i.exo).zone;
      if (!res.includes(z)) res.push(z);
    }
  return res;
}

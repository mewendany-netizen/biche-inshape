/**
 * La bibliothèque : chercher un des 79 exercices (`exercices.ts`) et sa règle selon la semaine. Cahier des charges :
 * onglets Zone fessiers, bras, dos, épaules, abdos, pecs ; noms officiels de l'onglet Consignes. L'identifiant de chaque exercice est celui de son dessin (dossier `illustrations/`).
 * « Lesté » désigne le même exercice avec des haltères en main : step-up lesté et split squat bulgare lesté
 * partagent la charge du step-up et du bulgare (seul le dessin change).
 */
import type { Equipement } from './charges';
import { EXERCICES } from './exercices';
import type { RegleExo } from './progression';

export type Zone = 'fessiers' | 'bras' | 'dos' | 'epaules' | 'abdos' | 'pecs' | 'jambes';

/** Muscles comptés pour la silhouette (une série compte 1 pour chaque muscle principal). */
export type Muscle =
  'fessiers' | 'quadriceps' | 'ischios' | 'biceps' | 'triceps' | 'dos' | 'arriereEpaule' | 'epaules' | 'pecs' | 'abdos' | 'mollets';

/** Ordre de priorité des zones (profil d'Yléna) : du plus prioritaire au moins prioritaire. */
export const PRIORITE_ZONES: readonly Zone[] = ['fessiers', 'bras', 'dos', 'epaules', 'abdos', 'pecs'];

/**
 * Toutes les zones de la bibliothèque. « Jambes » (leg extension, mollets) n'a pas de priorité : ses exercices s'ajoutent de
 * temps en temps, sans compter dans les fessiers, le rattrapage, le bilan, le focus ni les séances en plus (décision du 24/12).
 */
export const ZONES: readonly Zone[] = [...PRIORITE_ZONES, 'jambes'];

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
  /** ⭐ */
  incontournable: boolean;
  incrementLarge: boolean;
  depassementLarge: boolean;
  /** Jamais de répétitions au-dessus du haut de la fourchette. */
  sansDepassement: boolean;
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

const PAR_ID = new Map(EXERCICES.map((e) => [e.id, e]));

export function exercice(id: string): Exercice {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(`exercice inconnu : ${id}`);
  return e;
}

const GROS_MUSCLES: readonly Muscle[] = ['fessiers', 'quadriceps', 'ischios', 'dos', 'pecs'];

/**
 * Repos en secondes : 1 min 30 dès qu'un gros muscle travaille, 1 min pour les petits (décision de Mewen, 23/12).
 * Superset : donner les 2 exercices, le repos après la paire est le plus long des deux.
 */
export function reposDe(...ids: string[]): number {
  return ids.some((id) => exercice(id).muscles.some((m) => GROS_MUSCLES.includes(m))) ? 90 : 60;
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
    sansDepassement: e.sansDepassement,
    grosExo: e.grosExo,
  };
}

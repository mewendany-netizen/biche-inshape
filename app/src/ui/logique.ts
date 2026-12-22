/**
 * Calculs propres aux écrans (sans affichage) : durée estimée, zones d'une séance, couleurs du récap,
 * textes des répétitions. Le moteur de règles reste dans src/moteur.
 */
import { type EtatApp, formuleDeLaSemaine, seancesDeLaSemaine, semaineReelle, seriesParMuscle, zonesARattraper } from '../moteur/app';
import { type Muscle, type Zone, exercice } from '../moteur/bibliotheque';
import type { Seance } from '../moteur/programme';
import { type DateISO, ajouterJours, lundiDe } from '../moteur/rythme';
import type { CouleursSilhouette } from './silhouette-formes';
import { BLEU_MUSCLE, GRIS_MUSCLE, NIVEAUX } from './images';

export const NOM_ZONE_COURT: Record<Zone, string> = {
  fessiers: 'Fessiers',
  bras: 'Bras',
  dos: 'Dos',
  epaules: 'Épaules',
  abdos: 'Abdos',
  pecs: 'Pecs',
};

export const NOM_MUSCLE: Record<Muscle, string> = {
  fessiers: 'Fessiers',
  quadriceps: 'Quadriceps',
  ischios: 'Ischios',
  biceps: 'Biceps',
  triceps: 'Triceps',
  dos: 'Dos',
  arriereEpaule: "Arrière d'épaule",
  epaules: 'Épaules',
  pecs: 'Pecs',
  abdos: 'Abdos',
};

/** « Dos · Bras · Épaules · Pecs · Abdos » : les zones de la séance, dans l'ordre où elles arrivent. */
export function zonesDeLaSeance(s: Seance): Zone[] {
  const res: Zone[] = [];
  for (const b of s.blocs) for (const i of b.items) {
    const z = exercice(i.exo).zone;
    if (!res.includes(z)) res.push(z);
  }
  return res;
}

function arrondi5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/**
 * Durée estimée, échauffement compris (onglets Zone fessiers, Semaine type et Cycle 2) : Fessiers 45 min (S1-2),
 * 50 min (S3-8), 1 h 10 (S9-12), 1 h au cycle 2 en 4 séances, 1 h 15 en 3 séances ; Haut du corps 50 min (S1-2) puis
 * 1 h 10 ; Tirage et Poussée 1 h 10 ; Bonus 50 min. Séance allégée : environ 60 % (moitié des séries).
 * Séance en plus : 8 min d'échauffement et environ 2 min 30 par série.
 */
export function dureeEstimee(s: Seance, semaine: number, formule: 3 | 4): number {
  let d: number;
  if (s.id === 'en-plus') {
    const series = s.blocs.reduce((n, b) => n + b.items.reduce((k, i) => k + i.series, 0), 0);
    d = 8 + series * 2.5;
  } else if (s.id === 'fessiers-a' || s.id === 'fessiers-b') {
    d = semaine <= 2 ? 45 : semaine <= 8 ? 50 : semaine <= 13 ? 70 : formule === 4 ? 60 : 75;
  } else if (s.id === 'haut-du-corps') {
    d = semaine <= 2 ? 50 : semaine <= 13 ? 70 : 75;
  } else if (s.id === 'bonus') {
    d = 50;
  } else {
    d = 70;
  }
  if (s.allegee && s.id !== 'en-plus') d *= 0.6;
  return arrondi5(d);
}

/** « ≈ 50 min », « ≈ 1 h 10 » */
export function texteDuree(min: number): string {
  if (min < 60) return `≈ ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `≈ ${h} h` : `≈ ${h} h ${String(m).padStart(2, '0')}`;
}

/** Durée réelle : « 46 min », « 1 h 05 ». */
export function texteDureeReelle(min: number): string {
  const t = Math.max(1, Math.round(min));
  if (t < 60) return `${t} min`;
  return `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;
}

/** Durée estimée de la séance pour la semaine en cours. */
export function dureeDe(app: EtatApp, s: Seance, aujourdhui: DateISO): number {
  const sr = semaineReelle(app, aujourdhui);
  return dureeEstimee(s, sr.semaineProgramme, formuleDeLaSemaine(app, sr.lundi));
}

/** « 10 reps », « 10 par jambe », « 30 s », « 12 par bras ». */
export function texteCible(exo: string, cible: number): string {
  const e = exercice(exo);
  if (e.unite === 'secondes') return e.cote === 'cote' ? `${cible} s par côté` : `${cible} s`;
  if (e.cote === 'jambe') return `${cible} par jambe`;
  if (e.cote === 'bras') return `${cible} par bras`;
  if (e.cote === 'cote') return `${cible} par côté`;
  return `${cible} reps`;
}

/** Valeur courte de la tuile « Reps » : « 11 », « 30 s ». */
export function valeurCible(exo: string, cible: number): string {
  return exercice(exo).unite === 'secondes' ? `${cible} s` : String(cible);
}

// ---------------------------------------------------------------------------------------------------------
// Mon corps : couleurs du récap

/**
 * Niveau de départ de chaque muscle, selon les priorités d'Yléna (fessiers n° 1, bras n° 2, dos, épaules et
 * abdos, puis pecs ; les ischios suivent les fessiers, les quadriceps accompagnent) : 0 = très sollicité,
 * 3 = pas assez. C'est la couleur d'une semaine faite en entier, comme sur la maquette « Mon corps ».
 */
const NIVEAU_PRIORITE: Record<Muscle, number> = {
  fessiers: 0,
  ischios: 1,
  biceps: 1,
  triceps: 1,
  dos: 1,
  quadriceps: 2,
  epaules: 2,
  arriereEpaule: 2,
  abdos: 2,
  pecs: 3,
};

const MUSCLES: Muscle[] = ['fessiers', 'quadriceps', 'ischios', 'biceps', 'triceps', 'dos', 'arriereEpaule', 'epaules', 'pecs', 'abdos'];

/** Séries prévues par muscle dans les séances du plan de la semaine (hors séances facultatives). */
export function seriesPrevuesParMuscle(seances: Seance[]): Partial<Record<Muscle, number>> {
  const res: Partial<Record<Muscle, number>> = {};
  for (const s of seances) {
    if (s.facultative) continue;
    for (const b of s.blocs) for (const i of b.items) for (const m of exercice(i.exo).muscles) res[m] = (res[m] ?? 0) + i.series;
  }
  return res;
}

/**
 * Niveau affiché (0 à 3) : le niveau de priorité, éclairci quand la semaine est moins faite que prévu
 * (séries faites / séries prévues de la semaine) et foncé d'un cran au-delà de 130 % (séances en plus).
 */
export function niveauRecap(m: Muscle, faites: number, prevues: number): number {
  const base = NIVEAU_PRIORITE[m];
  if (faites <= 0) return 3;
  const r = prevues > 0 ? faites / prevues : 1;
  const decalage = r >= 1.3 ? -1 : r >= 0.9 ? 0 : r >= 0.5 ? 1 : 2;
  return Math.min(3, Math.max(0, base + decalage));
}

export interface Recap {
  niveaux: Record<Muscle, number>;
  couleurs: CouleursSilhouette;
  semaine: number;
  faites: Partial<Record<Muscle, number>>;
  aRattraper: Zone[];
  seancesFaites: number;
}

export function couleursDeNiveaux(niv: (m: Muscle) => string): CouleursSilhouette {
  return {
    fessiers: niv('fessiers'),
    moyenFessier: niv('fessiers') === NIVEAUX[0] ? '#C9443A' : niv('fessiers'),
    quadriceps: niv('quadriceps'),
    ischios: niv('ischios'),
    biceps: niv('biceps'),
    triceps: niv('triceps'),
    dos: niv('dos'),
    arriereEpaule: niv('arriereEpaule'),
    epaules: niv('epaules'),
    pecs: niv('pecs'),
    abdos: niv('abdos'),
  };
}

export function recapDeLaSemaine(app: EtatApp, aujourdhui: DateISO): Recap {
  const lundi = lundiDe(aujourdhui);
  const faites = seriesParMuscle(app, lundi, ajouterJours(lundi, 6));
  const prevues = seriesPrevuesParMuscle(seancesDeLaSemaine(app, aujourdhui));
  const niveaux = {} as Record<Muscle, number>;
  for (const m of MUSCLES) niveaux[m] = niveauRecap(m, faites[m] ?? 0, prevues[m] ?? 0);
  const seancesFaites = app.journal.filter((j) => j.date >= lundi && j.date <= ajouterJours(lundi, 6)).length;
  return {
    niveaux,
    couleurs: couleursDeNiveaux((m) => NIVEAUX[niveaux[m]] as string),
    semaine: semaineReelle(app, aujourdhui).semaineProgramme,
    faites,
    aRattraper: zonesARattraper(app, lundi),
    seancesFaites,
  };
}

const NOM_NIVEAU = ['très sollicités', 'bien', 'moyen', 'pas assez'];

/** Texte lu par VoiceOver pour la silhouette du récap. */
export function labelRecap(r: Recap, vue: 'face' | 'dos'): string {
  const muscles: Muscle[] = vue === 'face' ? ['epaules', 'pecs', 'biceps', 'abdos', 'quadriceps'] : ['fessiers', 'dos', 'triceps', 'arriereEpaule', 'ischios'];
  return `Silhouette de ${vue === 'face' ? 'face' : 'dos'} : ${muscles.map((m) => `${NOM_MUSCLE[m].toLowerCase()} ${NOM_NIVEAU[r.niveaux[m]]}`).join(', ')}`;
}

/** Fin de séance : seuls les muscles des exercices faits sont colorés (jamais selon le nom de la séance). */
export function musclesTravailles(exosFaits: string[]): Muscle[] {
  const res: Muscle[] = [];
  for (const id of exosFaits) for (const m of exercice(id).muscles) if (!res.includes(m)) res.push(m);
  return MUSCLES.filter((m) => res.includes(m));
}

export function couleursDuJour(muscles: Muscle[]): CouleursSilhouette {
  return couleursDeNiveaux((m) => (muscles.includes(m) ? BLEU_MUSCLE : GRIS_MUSCLE));
}

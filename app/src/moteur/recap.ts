/** « Mon corps » : les muscles travaillés, et le récap de la semaine. */
import { type Muscle, type Zone, exercice } from './bibliotheque';
import { EtatApp } from './etat';
import { type DateISO, ajouterJours, lundiDe } from './rythme';
import type { Seance } from './seances';
import { seancesDeLaSemaine, semaineReelle, zonesARattraper } from './semaine';

/**
 * Mon corps : séries faites par muscle sur une période (comptage du 03/12 : une série compte 1 pour chacun
 * des muscles principaux de l'exercice ; les muscles secondaires ne comptent pas).
 */
export function seriesParMuscle(app: EtatApp, du: DateISO, au: DateISO): Partial<Record<Muscle, number>> {
  const res: Partial<Record<Muscle, number>> = {};
  for (const j of app.journal) {
    if (j.date < du || j.date > au) continue;
    for (const x of j.exos) for (const m of exercice(x.exo).muscles) res[m] = (res[m] ?? 0) + x.faites;
  }
  return res;
}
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
  semaine: number;
  faites: Partial<Record<Muscle, number>>;
  aRattraper: Zone[];
  seancesFaites: number;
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
    semaine: semaineReelle(app, aujourdhui).semaineProgramme,
    faites,
    aRattraper: zonesARattraper(app, lundi),
    seancesFaites,
  };
}

/** Fin de séance : seuls les muscles des exercices faits sont colorés (jamais selon le nom de la séance). */
export function musclesTravailles(exosFaits: string[]): Muscle[] {
  const res: Muscle[] = [];
  for (const id of exosFaits) for (const m of exercice(id).muscles) if (!res.includes(m)) res.push(m);
  return MUSCLES.filter((m) => res.includes(m));
}

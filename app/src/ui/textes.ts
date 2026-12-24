/** Textes courts communs aux écrans : noms, durées, répétitions. */
import { type Muscle, type Zone, exercice } from '../moteur/bibliotheque';
import { type Recap } from '../moteur/recap';

export const NOM_ZONE_COURT: Record<Zone, string> = {
  fessiers: 'Fessiers',
  bras: 'Bras',
  dos: 'Dos',
  epaules: 'Épaules',
  abdos: 'Abdos',
  pecs: 'Pecs',
  jambes: 'Jambes',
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
  mollets: 'Mollets',
};

/** Le conseil en cas de douleur : le même dans le « i », la fiche et « Remplacer ». */
export const EN_CAS_DE_DOULEUR = "Douleur articulaire : arrête et remplace l'exercice. Si elle persiste, consulte un médecin ou un kiné.";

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

/** Les muscles nommés sur la silhouette de face, puis de dos. */
export const MUSCLES_DE_LA_VUE: Record<'face' | 'dos', readonly Muscle[]> = {
  face: ['epaules', 'pecs', 'biceps', 'abdos', 'quadriceps'],
  dos: ['fessiers', 'dos', 'triceps', 'arriereEpaule', 'ischios', 'mollets'],
};

const NOM_NIVEAU = ['très sollicités', 'bien', 'moyen', 'pas assez'];

/** Texte lu par VoiceOver pour la silhouette du récap. */
export function labelRecap(r: Recap, vue: 'face' | 'dos'): string {
  const muscles = MUSCLES_DE_LA_VUE[vue].filter((m) => m !== 'mollets' || r.faites.mollets); // sinon « entretien », en gris
  return `Silhouette de ${vue === 'face' ? 'face' : 'dos'} : ${muscles.map((m) => `${NOM_MUSCLE[m].toLowerCase()} ${NOM_NIVEAU[r.niveaux[m]]}`).join(', ')}`;
}

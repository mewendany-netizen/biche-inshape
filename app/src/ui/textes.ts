/** Textes courts communs aux écrans : noms, durées, répétitions. */
import { type Exercice, type Muscle, type Zone, exercice, regle } from '../moteur/bibliotheque';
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

const PAR_COTE: Record<Exercice['cote'], string> = { aucun: '', jambe: ' par jambe', bras: ' par bras', cote: ' par côté' };

/** « 10 reps », « 10 par jambe », « 30 s », « 12 par bras ». */
export function texteCible(exo: string, cible: number): string {
  const e = exercice(exo);
  if (e.unite === 'secondes') return `${cible} s${PAR_COTE[e.cote]}`;
  return `${cible}${PAR_COTE[e.cote] || ' reps'}`;
}

/** Les séries, avec la fourchette de la semaine : « 2 séries de 8 à 12 répétitions par jambe », « 2 séries de 20 à 40 s par côté ». */
export function texteSeries(exo: string, series: string, semaine: number): string {
  const e = exercice(exo);
  const { bas, haut } = regle(exo, semaine);
  return `${series} série${series === '1' ? '' : 's'} de ${bas} à ${haut} ${e.unite === 'secondes' ? 's' : 'répétitions'}${PAR_COTE[e.cote]}`;
}

/** Titre de la tuile des répétitions : « Reps », « Par jambe », « Durée ». */
export function titreCible(exo: string): string {
  const e = exercice(exo);
  const cote = PAR_COTE[e.cote].trim();
  if (cote) return cote.charAt(0).toUpperCase() + cote.slice(1);
  return e.unite === 'secondes' ? 'Durée' : 'Reps';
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

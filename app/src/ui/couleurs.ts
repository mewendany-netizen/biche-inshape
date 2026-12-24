/** Couleurs des muscles sur les silhouettes. */
import { type Muscle } from '../moteur/bibliotheque';
import type { Recap } from '../moteur/recap';
import type { CouleursSilhouette } from './silhouettes';

/** Couleurs du récap (cahier des charges : rouge foncé = très sollicité, dégradé, vert clair = pas assez). */
export const NIVEAUX = ['#B3261E', '#EF7D57', '#F7D46A', '#B8E3B0'] as const;
const GRIS_MUSCLE = '#E4E0DA';
const BLEU_MUSCLE = '#2A72B5';

/** Mollets non travaillés : gris « entretien », comme la légende de « Mon corps ». */
export const GRIS_ENTRETIEN = '#D9D4CF';

function couleursDeNiveaux(niv: (m: Muscle) => string): CouleursSilhouette {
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
    mollets: niv('mollets'),
  };
}

/** Récap de la semaine : chaque muscle selon son niveau (0 = très sollicité, 3 = pas assez). */
export function couleursDuRecap(r: Recap): CouleursSilhouette {
  return couleursDeNiveaux((m) => (m === 'mollets' && !r.faites.mollets ? GRIS_ENTRETIEN : (NIVEAUX[r.niveaux[m]] as string)));
}

/** Fin de séance : seulement les muscles travaillés. */
export function couleursDuJour(muscles: Muscle[]): CouleursSilhouette {
  return couleursDeNiveaux((m) => (muscles.includes(m) ? BLEU_MUSCLE : m === 'mollets' ? GRIS_ENTRETIEN : GRIS_MUSCLE));
}

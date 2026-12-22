/** Aides des tests de charges : exercices types, séries faites d'un coup. */
import type { Charge } from '../src/moteur/charges';
import type { Materiel } from '../src/moteur/materiel';
import {
  type ContexteExo,
  type Deroulement,
  type EtatExo,
  type RegleExo,
  type Reponse,
  type Retour,
  cloturer,
  demarrer,
  estTermine,
  serieCourante,
  valider,
} from '../src/moteur/progression';

const base = { unite: 'reps' as const, incrementLarge: false, depassementLarge: false, grosExo: false };

export const RDL: RegleExo = {
  ...base,
  id: 'rdl-halteres',
  equipement: { type: 'halteres', nb: 2, depart: 2000 },
  bas: 10,
  haut: 12,
  grosExo: true,
};
export const HIP_THRUST_BARRE: RegleExo = {
  ...base,
  id: 'hip-thrust-barre',
  equipement: { type: 'barre', barre: 'droite' },
  bas: 8,
  haut: 12,
  grosExo: true,
};
export const ELEVATIONS: RegleExo = {
  ...base,
  id: 'elevations-laterales-halteres',
  equipement: { type: 'halteres', nb: 2, depart: 1000 },
  bas: 10,
  haut: 20,
  incrementLarge: true,
  depassementLarge: true,
};
export const ROWING: RegleExo = {
  ...base,
  id: 'rowing-haltere-un-bras',
  equipement: { type: 'halteres', nb: 1, depart: 2000 },
  bas: 8,
  haut: 12,
};
export const CHEST_PRESS: RegleExo = {
  ...base,
  id: 'chest-press-machine',
  equipement: { type: 'machine', machine: 'chest-press' },
  bas: 8,
  haut: 12,
};
export const ABDUCTION: RegleExo = {
  ...base,
  id: 'abduction-machine',
  equipement: { type: 'machine', machine: 'abduction' },
  bas: 15,
  haut: 20,
  depassementLarge: true,
};
export const PRESSE: RegleExo = {
  ...base,
  id: 'presse-pieds-hauts',
  equipement: { type: 'machine', machine: 'presse' },
  bas: 10,
  haut: 15,
  grosExo: true,
};
export const SQUAT_GOBELET: RegleExo = {
  ...base,
  id: 'squat-gobelet',
  equipement: { type: 'corps', lestInitial: { nb: 1, g: 4000 } },
  bas: 10,
  haut: 12,
  grosExo: true,
};
export const CURL_EZ: RegleExo = {
  ...base,
  id: 'curl-barre-ez',
  equipement: { type: 'barre', barre: 'ez' },
  bas: 10,
  haut: 15,
  incrementLarge: true,
  depassementLarge: true,
};
export const TRACTIONS: RegleExo = { ...base, id: 'tractions-elastique', equipement: { type: 'elastique' }, bas: 6, haut: 10 };
export const GAINAGE_LATERAL: RegleExo = {
  ...base,
  id: 'gainage-lateral',
  unite: 'secondes',
  equipement: { type: 'corps', lestInitial: null },
  bas: 20,
  haut: 40,
};
export const PLANCHE_LESTEE: RegleExo = {
  ...base,
  id: 'planche-lestee',
  unite: 'secondes',
  equipement: { type: 'liste', valeurs: [2500, 5000] },
  bas: 20,
  haut: 40,
};

export const TOUS: RegleExo[] = [
  RDL,
  HIP_THRUST_BARRE,
  ELEVATIONS,
  ROWING,
  CHEST_PRESS,
  ABDUCTION,
  PRESSE,
  SQUAT_GOBELET,
  CURL_EZ,
  TRACTIONS,
  GAINAGE_LATERAL,
  PLANCHE_LESTEE,
];

export const RETOUR_BIEN: Retour = { ressenti: 'bien', avis: null, semaine: 3, cycle: 1 };

/** Fait toutes les séries de l'exercice, avec les réponses données dans l'ordre (ou la dernière répétée). */
export function faire(r: RegleExo, e: EtatExo, m: Materiel, ctx: ContexteExo, reponses: Reponse[] = ['2-4']): Deroulement {
  let d = demarrer(r, e, m, ctx);
  let i = 0;
  while (!estTermine(d)) {
    const s = serieCourante(d);
    if (s === null) break;
    const rep = s.question ? (reponses[Math.min(i++, reponses.length - 1)] as Reponse) : null;
    d = valider(d, r, m, rep);
  }
  return d;
}

/** Une séance complète : démarrer, faire, clôturer. */
export function seance(
  r: RegleExo,
  e: EtatExo,
  m: Materiel,
  ret: Partial<Retour> = {},
  ctx: Partial<ContexteExo> = {},
  reponses?: Reponse[],
): EtatExo {
  const d = faire(r, e, m, { series: 3, allegee: false, ...ctx }, reponses);
  return cloturer(r, e, m, d, { ...RETOUR_BIEN, ...ret });
}

export function g(c: Charge): number {
  if (c.type === 'halteres') return c.g;
  if (c.type === 'barre' || c.type === 'disques') return c.parCote;
  if (c.type === 'crans') return c.cran;
  if (c.type === 'corps') return c.lest ? c.lest.g : 0;
  if (c.type === 'elastique') return c.niveau;
  return c.g;
}

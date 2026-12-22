/** Séance en plus : les exercices de la partie choisie, pris dans les séances de la semaine. */
import { plafondFessiers } from './ajustements';
import { type Zone, exercice } from './bibliotheque';
import { JOURS } from './calendrier';
import type { EtatApp } from './etat';
import { type DateISO, jourDeLaSemaine } from './rythme';
import type { Bloc, Seance } from './seances';
import { seancesDeReference, semaineDuProgramme } from './semaine';

export type ChoixEnPlus = Zone | 'haut-du-corps';

export const CHOIX_EN_PLUS: readonly { choix: ChoixEnPlus; nom: string }[] = [
  { choix: 'fessiers', nom: 'Fessiers' },
  { choix: 'haut-du-corps', nom: 'Haut du corps' },
  { choix: 'bras', nom: 'Bras' },
  { choix: 'dos', nom: 'Dos' },
  { choix: 'epaules', nom: 'Épaules' },
  { choix: 'abdos', nom: 'Abdos' },
  { choix: 'pecs', nom: 'Pecs' },
];

/** Séries au plus dans une séance en plus : le plafond fessiers, ou la taille de la séance Haut du corps (26). */
const PLAFOND_EN_PLUS = 26;

/**
 * Séance en plus : les exercices de la partie du corps choisie, pris dans les séances de la semaine, avec leurs
 * séries et leurs charges (une seule progression par exercice). Elle compte dans le récap et comme séance de la semaine.
 */
export function seanceEnPlus(app: EtatApp, aujourdhui: DateISO, choix: ChoixEnPlus): Seance {
  const zones: Zone[] = choix === 'haut-du-corps' ? ['dos', 'pecs', 'epaules', 'bras', 'abdos'] : [choix];
  const semaine = semaineDuProgramme(app, aujourdhui);
  const plafond = choix === 'fessiers' ? plafondFessiers(semaine) : PLAFOND_EN_PLUS;
  const reference = seancesDeReference(app, aujourdhui);
  const vus = new Set<string>();
  const blocs: Bloc[] = [];
  let total = 0;
  for (const x of reference) {
    for (const b of x.blocs) {
      if (!b.items.every((i) => zones.includes(exercice(i.exo).zone))) continue;
      if (b.items.some((i) => vus.has(i.exo))) continue;
      const n = b.items.reduce((k, i) => k + i.series, 0);
      if (total + n > plafond) continue;
      b.items.forEach((i) => vus.add(i.exo));
      blocs.push({ ...b, emplacement: `ep-${b.emplacement}`, items: b.items.map((i) => ({ ...i, dropset: false })) });
      total += n;
    }
  }
  // Ordre de la zone : les gros exercices d'abord (ordre des séances), les abdos à la fin.
  blocs.sort((a, b) => Number(a.role === 'abdos') - Number(b.role === 'abdos'));
  const nom = CHOIX_EN_PLUS.find((c) => c.choix === choix)?.nom ?? '';
  // Allégée ou non, réserve : comme les séances prévues de la semaine (semaine 13, semaine légère, reprise).
  const { allegee, reserve } = reference[0] as Seance;
  return {
    id: 'en-plus',
    nom: `Séance en plus · ${nom}`,
    jour: JOURS[jourDeLaSemaine(aujourdhui)] as Seance['jour'],
    facultative: true,
    echauffement: choix === 'fessiers' ? 'fessiers' : 'haut',
    reserve,
    allegee,
    essaiTractionSansAide: false,
    blocs,
    ajustements: [],
  };
}

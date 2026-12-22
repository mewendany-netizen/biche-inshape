/** Séance en plus : Yléna choisit une partie du corps (cahier des charges, onglet principal). */
import { type EtatApp, contexteDeLaSemaine } from './app';
import { type Zone, exercice } from './bibliotheque';
import { JOURS } from './calendrier';
import { type Bloc, type Seance, plafondFessiers } from './programme';
import { type DateISO, jourDeLaSemaine } from './rythme';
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
  const vus = new Set<string>();
  const blocs: Bloc[] = [];
  let total = 0;
  for (const x of seancesDeReference(app, aujourdhui)) {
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
  const ctx = contexteDeLaSemaine(app, aujourdhui);
  return {
    id: 'en-plus',
    nom: `Séance en plus · ${nom}`,
    jour: JOURS[jourDeLaSemaine(aujourdhui)] as Seance['jour'],
    facultative: true,
    echauffement: choix === 'fessiers' ? 'fessiers' : 'haut',
    reserve: semaine <= 2 ? '3' : semaine <= 8 ? '2' : '1 à 2',
    allegee: ctx.allegee,
    essaiTractionSansAide: false,
    blocs,
    ajustements: [],
  };
}

/** « Mon corps » : les muscles travaillés, et le récap de la semaine. */
import { type Muscle, exercice } from './bibliotheque';
import { EtatApp } from './etat';
import { type DateISO } from './rythme';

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

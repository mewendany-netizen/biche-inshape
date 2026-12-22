import { JOURS } from '../../../moteur/calendrier';
import { changerJoursDeSalle } from '../../../moteur/reglages';
import { choisirFormule } from '../../../moteur/semaine';
import { CARTE_LEGERE, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { INITIALES_JOURS } from '../../dates';

/** Mes jours de salle, et 3 ou 4 séances dès la semaine 14. */
export function JoursEtSeances() {
  const { app, jourProgramme, maj } = useCtx();
  const formule = app.formules.length ? (app.formules[app.formules.length - 1] as { formule: 3 | 4 }).formule : 4;
  return (
    <>
      <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
        <Surtitre>Mes jours de salle</Surtitre>
        <div style="display: flex; gap: 5px">
          {INITIALES_JOURS.map((l, j) => {
            const actif = app.joursDeSalle.includes(j);
            return (
              <button
                key={j}
                aria-pressed={actif}
                aria-label={JOURS[j]}
                onClick={() => maj((a) => changerJoursDeSalle(a, actif ? a.joursDeSalle.filter((x) => x !== j) : [...a.joursDeSalle, j]))}
                style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 14px; font-weight: 800; padding: 0`}
              >
                {l}
              </button>
            );
          })}
        </div>
        <span style="font-size: 13px; font-weight: 700; color: #4F5659">
          L'app place les séances sur ces jours, en respectant les règles de repos.
        </span>
      </div>
      <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
        <Surtitre>Séances dès la semaine 14</Surtitre>
        <div role="radiogroup" style="display: flex; gap: 6px">
          {([3, 4] as const).map((f) => (
            <button
              key={f}
              role="radio"
              aria-checked={formule === f}
              onClick={() => maj((a) => choisirFormule(a, f, jourProgramme))}
              style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${formule === f ? '#2A72B5' : '#F3F1EE'}; color: ${formule === f ? '#FFFFFF' : '#4F5659'}; font-size: 15px; font-weight: 800`}
            >
              {f === 3 ? '3' : '4 + bonus'}
            </button>
          ))}
        </div>
        <span style="font-size: 13px; font-weight: 700; color: #4F5659">
          Modifiable quand tu veux. Effet le lundi suivant, charges gardées.
        </span>
      </div>
    </>
  );
}

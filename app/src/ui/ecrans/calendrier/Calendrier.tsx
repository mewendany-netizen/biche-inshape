import { planDeLaSemaine } from '../../../moteur/plan';
import { semainesAVenir, semainesAVenirPendantLEssai } from '../../../moteur/prevision';
import { Entete } from '../../composants';
import { useCtx } from '../../contexte';
import { Mois } from './Mois';
import { Semaine } from './Semaine';

/** Calendrier : le mois (avec les 4 prochaines semaines), puis les séances de la semaine (maquette Calendrier). */
export function Calendrier() {
  const { app, aujourdhui, avantDepart, essai, reel } = useCtx();
  const plan = avantDepart ? [] : planDeLaSemaine(app, aujourdhui);
  const suite = essai ? semainesAVenirPendantLEssai(reel, app, aujourdhui) : semainesAVenir(app, aujourdhui);
  return (
    <div class="ecran">
      <Entete titre="Calendrier" />
      <div class="defile">
        <Mois plan={plan} suite={suite} />
        {!avantDepart && <Semaine plan={plan} />}
      </div>
    </div>
  );
}

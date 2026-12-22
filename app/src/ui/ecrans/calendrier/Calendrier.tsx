import { planDeLaSemaine } from '../../../moteur/plan';
import { Entete } from '../../composants';
import { useCtx } from '../../contexte';
import { Mois } from './Mois';
import { Semaine } from './Semaine';

/** Calendrier : le mois, puis les séances de la semaine (maquette Calendrier). */
export function Calendrier() {
  const { app, aujourdhui, avantDepart } = useCtx();
  const plan = avantDepart ? [] : planDeLaSemaine(app, aujourdhui);
  return (
    <div class="ecran">
      <Entete titre="Calendrier" />
      <div class="defile">
        <Mois plan={plan} />
        {!avantDepart && <Semaine plan={plan} />}
      </div>
    </div>
  );
}

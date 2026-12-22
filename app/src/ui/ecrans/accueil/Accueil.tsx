import { planDeLaSemaine } from '../../../moteur/plan';
import { programmeFini, semaineReelle } from '../../../moteur/semaine';
import { useCtx } from '../../contexte';
import { dateEntete } from '../../dates';
import { AvantDepart } from './AvantDepart';
import { JourDeRepos } from './JourDeRepos';
import { JourDeSeance } from './JourDeSeance';
import { ProgrammeFini } from './ProgrammeFini';

/** Accueil : choisit l'écran selon le jour (avant le départ, jour de séance, jour de repos, programme fini). */
export function Accueil() {
  const { app, aujourdhui, avantDepart } = useCtx();
  if (avantDepart) return <AvantDepart />;
  if (programmeFini(app, aujourdhui)) return <ProgrammeFini />;
  const entete = `${dateEntete(aujourdhui)} · Semaine ${semaineReelle(app, aujourdhui).semaineProgramme}`;
  const plan = planDeLaSemaine(app, aujourdhui);
  const duJour = plan.find((p) => p.statut === 'aujourdhui');
  // Une séance en plus faite aujourd'hui ne remplace pas la séance prévue du jour.
  const seanceDuPlanFaite = app.journal.some((j) => j.date === aujourdhui && !j.enPlus);
  if (duJour && !seanceDuPlanFaite) return <JourDeSeance plan={plan} s0={duJour.seance} entete={entete} />;
  return <JourDeRepos entete={entete} />;
}

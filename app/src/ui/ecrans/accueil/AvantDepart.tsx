import { BarreOnglets, BoutonSecondaire, CARTE_LEGERE, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { dateEntete, dateLongue, nomDuJour } from '../../dates';
import { Biche } from '../../images';
import { BoutonReglages } from './morceaux';

/** Avant le premier jour : la date de départ, et la semaine d'essai. */
export function AvantDepart() {
  const { app, aujourdhui, commencerEssai } = useCtx();
  return (
    <div class="ecran">
      <div style="display: flex; align-items: center; gap: 10px">
        <div style="flex: 1; display: flex; flex-direction: column; gap: 2px">
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">{dateEntete(aujourdhui)}</span>
          <h1 style="font-size: 30px">Coucou Yléna</h1>
        </div>
        <BoutonReglages />
      </div>
      <div style="background: #DCEEFB; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px">
        <Biche palier={1} dort taille={128} />
        <h2 style="font-size: 24px; text-align: center">Le programme commence {nomDuJour(app.depart)}</h2>
        <span style="font-size: 15px; font-weight: 700; color: #3D5A73; text-align: center">
          {dateLongue(app.depart)}. Ta biche t'attend.
        </span>
      </div>
      <span style="font-size: 14px; font-weight: 700; color: #4F5659; text-align: center">La date se change dans les Réglages.</span>
      <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
        <Surtitre>Semaine d'essai</Surtitre>
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">
          Teste l'app à la salle avant le vrai départ. Rien ne compte : tout est effacé le jour du départ.
        </span>
        <BoutonSecondaire onClick={commencerEssai}>Faire une semaine d'essai</BoutonSecondaire>
      </div>
      <BarreOnglets actif="accueil" />
    </div>
  );
}

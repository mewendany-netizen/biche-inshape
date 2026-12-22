import { BarreOnglets, BoutonSecondaire } from '../../composants';
import { useCtx } from '../../contexte';
import { dateEntete } from '../../dates';
import { Biche } from '../../images';
import { BoutonReglages } from './morceaux';

/** Après la semaine 25. */
export function ProgrammeFini() {
  const { aujourdhui, aller } = useCtx();
  return (
    <div class="ecran">
      <div style="display: flex; align-items: center; gap: 10px">
        <div style="flex: 1; display: flex; flex-direction: column; gap: 2px">
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">{dateEntete(aujourdhui)} · Programme terminé</span>
          <h1 style="font-size: 30px">Bravo Yléna</h1>
        </div>
        <BoutonReglages />
      </div>
      <button
        onClick={() => aller({ nom: 'biche' })}
        style="border: none; background: #FCE7A8; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px"
      >
        <Biche palier={25} taille={140} />
        <h2 style="font-size: 24px">25 semaines, mission accomplie</h2>
        <span style="font-size: 15px; font-weight: 700; color: #4A3A00; text-align: center">
          Ta biche est au sommet. Tout ton historique est gardé.
        </span>
      </button>
      <BoutonSecondaire onClick={() => aller({ nom: 'calendrier' })}>Mon calendrier</BoutonSecondaire>
      <BoutonSecondaire onClick={() => aller({ nom: 'en-plus' })}>+ Faire une séance en plus</BoutonSecondaire>
      <BarreOnglets actif="accueil" />
    </div>
  );
}

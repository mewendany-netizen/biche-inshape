import { BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Feuille, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { dateLongue } from '../../dates';
import type { PropsCarte } from './carte';

/** Pendant la semaine d'essai : l'arrêter à la main. */
export function EssaiEnCours({ montrer }: PropsCarte) {
  const { reel, essai } = useCtx();
  if (!essai) return null;
  return (
    <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
      <Surtitre>Semaine d'essai</Surtitre>
      <span style="font-size: 13px; font-weight: 700; color: #4F5659">
        Rien ne compte. Tout est effacé le {dateLongue(reel.depart)}, jour du vrai départ. Les réglages de la salle sont gardés.
      </span>
      <BoutonSecondaire onClick={() => montrer(<FeuilleArreter onFermer={() => montrer(null)} />)} style="height: 46px; font-size: 15px">
        Arrêter l'essai maintenant
      </BoutonSecondaire>
    </div>
  );
}

function FeuilleArreter(p: { onFermer: () => void }) {
  const { reel, terminerEssai } = useCtx();
  return (
    <Feuille label="Arrêter l'essai" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Arrêter la semaine d'essai ?</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        Les séances, charges et notes de l'essai sont effacées. Les réglages de la salle sont gardés. Le vrai programme commence le{' '}
        {dateLongue(reel.depart)}.
      </span>
      <div style="display: flex; gap: 10px; align-items: center">
        <BoutonSecondaire onClick={p.onFermer} style="flex: 1">
          Continuer l'essai
        </BoutonSecondaire>
        <BoutonPrincipal style="flex: 1" onClick={terminerEssai}>
          Arrêter
        </BoutonPrincipal>
      </div>
    </Feuille>
  );
}

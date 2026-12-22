import { avecPlusPetitDisque, listeHalteres, type TailleDisque } from '../../../moteur/materiel';
import { changerReglagesMateriel } from '../../../moteur/reglages';
import { kg, kgSansUnite } from '../../../moteur/textesCharges';
import { CARTE_LEGERE, Feuille } from '../../composants';
import { useCtx } from '../../contexte';
import { dateLongue } from '../../dates';
import type { PropsCarte } from './carte';
import { FeuilleDate } from './FeuilleDate';

const LIGNE =
  'padding: 11px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; border: none; background: none; color: #2D3436; text-align: left';

/** Date de départ, haltères, plus petit disque, matériel. */
export function MaSalle({ montrer }: PropsCarte) {
  const { app, reel, aller } = useCtx();
  const h = listeHalteres(app.materiel);
  return (
    <div style={`${CARTE_LEGERE}; padding: 4px 16px; display: flex; flex-direction: column`}>
      <button style={LIGNE} onClick={() => montrer(<FeuilleDate onFermer={() => montrer(null)} />)}>
        <span style="font-size: 16px; font-weight: 800">Début du programme</span>
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">{dateLongue(reel.depart)}</span>
      </button>
      <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => aller({ nom: 'halteres' })}>
        <span style="font-size: 16px; font-weight: 800">Mes haltères</span>
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">
          {h.length ? `${kgSansUnite(h[0] as number)} à ${kg(h[h.length - 1] as number)}` : 'aucun'} ›
        </span>
      </button>
      <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => montrer(<FeuilleDisque onFermer={() => montrer(null)} />)}>
        <span style="font-size: 16px; font-weight: 800">Mon plus petit disque</span>
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">{kg(app.materiel.plusPetitDisque)} ›</span>
      </button>
      <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => aller({ nom: 'materiel' })}>
        <span style="font-size: 16px; font-weight: 800">Mon matériel</span>
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">barres, machines ›</span>
      </button>
    </div>
  );
}

/** Mon plus petit disque : toutes les hausses s'adaptent. */
function FeuilleDisque(p: { onFermer: () => void }) {
  const { app, jourProgramme, maj } = useCtx();
  const choisir = (t: TailleDisque) => {
    maj((a) => changerReglagesMateriel(a, avecPlusPetitDisque(a.materiel, t), jourProgramme));
    p.onFermer();
  };
  return (
    <Feuille label="Mon plus petit disque" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Mon plus petit disque</h2>
      <span style="font-size: 15px; font-weight: 700; color: #4F5659">
        Le plus petit disque de ta salle, pour les barres et la presse. Toutes les hausses s'adaptent.
      </span>
      <div style="display: flex; gap: 8px">
        {([1250, 2500, 5000] as TailleDisque[]).map((t) => {
          const actif = app.materiel.plusPetitDisque === t;
          return (
            <button
              key={t}
              aria-pressed={actif}
              onClick={() => choisir(t)}
              style={`flex: 1; height: 52px; border: none; border-radius: 16px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 16px; font-weight: 800`}
            >
              {kg(t)}
            </button>
          );
        })}
      </div>
    </Feuille>
  );
}

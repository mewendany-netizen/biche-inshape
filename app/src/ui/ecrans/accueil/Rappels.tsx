import { useState } from 'preact/hooks';
import { biche } from '../../../moteur/plan';
import { bilanAProposer } from '../../../moteur/semaine';
import { rappelSauvegarde } from '../../../stockage/donnees';
import { ecrireMemo, lireMemo } from '../../../stockage/souvenirs';
import { CARTE_LEGERE, Surtitre } from '../../composants';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';
import { Biche } from '../../images';

/** Les petites cartes du haut : bilan de la semaine 13, copie du dimanche. */
export function Rappels() {
  const { app, aujourdhui, aller } = useCtx();
  const [rappelVu, setRappelVu] = useState(lireMemo().rappelVu);
  const bilan = bilanAProposer(app, aujourdhui);
  const dimanche = rappelSauvegarde(aujourdhui) && rappelVu !== aujourdhui;
  const b = biche(app, aujourdhui);
  return (
    <>
      {bilan && (
        <button
          onClick={() => aller({ nom: 'bilan' })}
          style={`${CARTE_LEGERE}; border: none; padding: 14px 16px; display: flex; align-items: center; gap: 10px; text-align: left`}
        >
          <span style="flex: 1; display: flex; flex-direction: column; gap: 2px">
            <Surtitre>Bilan · semaine 13</Surtitre>
            <span style="font-size: 16px; font-weight: 800">Sur quoi tu veux insister ?</span>
          </span>
          <Icone nom="droite" couleur="#2D3436" />
        </button>
      )}
      {dimanche && (
        <div style="background: #DCEEFB; border-radius: 20px; padding: 10px 14px; display: flex; align-items: center; gap: 10px">
          <Biche palier={b.palier} dort={!b.eveillee} taille={44} />
          <span style="flex: 1; font-size: 14px; font-weight: 700; color: #24364A">
            Dimanche : pense à exporter une copie de tes données.
          </span>
          <button
            onClick={() => {
              ecrireMemo({ ...lireMemo(), rappelVu: aujourdhui });
              setRappelVu(aujourdhui);
              aller({ nom: 'reglages' });
            }}
            style="border: none; background: #2A72B5; color: #FFFFFF; border-radius: 18px; height: 36px; padding: 0 12px; font-size: 14px; font-weight: 800"
          >
            Exporter
          </button>
        </div>
      )}
    </>
  );
}

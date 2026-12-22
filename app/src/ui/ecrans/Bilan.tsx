/** Le questionnaire de bilan de la semaine 13. */
import { useState } from 'preact/hooks';
import { type Zone, PRIORITE_ZONES } from '../../moteur/bibliotheque';
import { repondreBilan } from '../../moteur/semaine';
import { BoutonPrincipal, BoutonSecondaire, Surtitre } from '../composants';
import { Etoile } from '../icones';
import { useCtx } from '../contexte';
import { NOM_ZONE_COURT } from '../textes';

export function Bilan() {
  const { app, maj, retour } = useCtx();
  const [zones, setZones] = useState<Zone[]>(app.zonesBilan);
  const basculer = (z: Zone) => setZones((l) => (l.includes(z) ? l.filter((x) => x !== z) : l.length >= 2 ? l : [...l, z]));
  return (
    <div class="ecran" style="gap: 14px">
      <Etoile haut={60} droite={40} taille={16} couleur="#F7D46A" />
      <Surtitre couleur="#2F6E9E">Bilan · semaine 13</Surtitre>
      <h1 style="font-size: 30px; line-height: 1.15">
        Bravo, cycle 1 terminé !<br />
        Sur quoi tu veux insister ?
      </h1>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        Choisis 1 ou 2 zones. Chacune aura 2 séries de plus par semaine pendant le cycle 2.
      </span>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        {PRIORITE_ZONES.map((z) => {
          const actif = zones.includes(z);
          return (
            <button
              key={z}
              aria-pressed={actif}
              onClick={() => basculer(z)}
              style={`min-height: 56px; border-radius: 20px; background: ${actif ? '#2A72B5' : '#FFFFFF'}; color: ${actif ? '#FFFFFF' : '#2D3436'}; border: 2px solid ${actif ? '#2A72B5' : '#E6E1DA'}; font-size: 17px; font-weight: 800`}
            >
              {NOM_ZONE_COURT[z]}
            </button>
          );
        })}
      </div>
      <div style="background: #DCEEFB; border-radius: 22px; padding: 14px 16px; font-size: 14px; font-weight: 700; line-height: 1.4; color: #24364A">
        Pas de réponse ? Le cycle 2 suit le plan prévu.
      </div>
      <div style="margin-top: auto; display: flex; gap: 10px; align-items: center">
        <BoutonSecondaire onClick={retour} style="flex: 1">
          Plus tard
        </BoutonSecondaire>
        <BoutonPrincipal
          disabled={zones.length === 0}
          style="flex: 1.4"
          onClick={() => {
            maj((a) => repondreBilan(a, zones));
            retour();
          }}
        >
          Valider
        </BoutonPrincipal>
      </div>
    </div>
  );
}

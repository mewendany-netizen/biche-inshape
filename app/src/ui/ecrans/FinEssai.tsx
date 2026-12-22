import { useState } from 'preact/hooks';
import { BoutonPrincipal, BoutonSecondaire } from '../composants';
import { useCtx } from '../contexte';
import { dateLongue } from '../dates';
import { Biche } from '../images';
import { envoyerSoucis } from '../partage';

/** Le jour du vrai départ : l'essai est effacé, les réglages de la salle restent. */
export function FinEssai() {
  const { reel, aujourdhui, soucis, terminerEssai } = useCtx();
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div class="ecran" style="gap: 16px; align-items: center; text-align: center">
      <div style="background: #DCEEFB; border-radius: 28px; padding: 18px 20px; display: flex; flex-direction: column; align-items: center; gap: 6px; align-self: stretch">
        <Biche palier={1} taille={128} />
        <h1 style="font-size: 28px">La semaine d'essai est finie</h1>
        <span style="font-size: 16px; font-weight: 700; color: #3D5A73">
          Le vrai programme commence {aujourdhui === reel.depart ? "aujourd'hui" : `le ${dateLongue(reel.depart)}`}.
        </span>
      </div>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        Les séances et les notes de l'essai sont effacées : elles ne comptent pas. Tes réglages de salle (matériel, haltères, jours) sont
        gardés.
      </span>
      {soucis.length > 0 && (
        <BoutonSecondaire style="align-self: stretch" onClick={() => void envoyerSoucis(soucis, aujourdhui).then(setMessage)}>
          Envoyer {soucis.length > 1 ? `les ${soucis.length} soucis` : 'le souci'} à Mewen
        </BoutonSecondaire>
      )}
      {message && <span style="font-size: 14px; font-weight: 800; color: #2E6B45">{message}</span>}
      <BoutonPrincipal onClick={terminerEssai} style="align-self: stretch; margin-top: auto">
        C'est parti !
      </BoutonPrincipal>
    </div>
  );
}

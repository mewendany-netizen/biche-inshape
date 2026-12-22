import { useState } from 'preact/hooks';
import { BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Feuille, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { envoyerSoucis } from '../../partage';
import type { PropsCarte } from './carte';

/** Soucis signalés pendant l'essai : les envoyer à Mewen, puis les effacer. */
export function SoucisSignales({ montrer }: PropsCarte) {
  const { soucis, aujourdhui } = useCtx();
  const [message, setMessage] = useState<string | null>(null);
  if (soucis.length === 0) return null;
  return (
    <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
      <Surtitre>Soucis signalés · {soucis.length}</Surtitre>
      <span style="font-size: 13px; font-weight: 700; color: #4F5659">Une page avec les captures, à envoyer à Mewen.</span>
      <div style="display: flex; gap: 8px">
        <button
          onClick={() => void envoyerSoucis(soucis, aujourdhui).then(setMessage)}
          style="flex: 1; height: 46px; border: none; border-radius: 23px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800"
        >
          Envoyer à Mewen
        </button>
        <button
          onClick={() => montrer(<FeuilleEffacerSoucis onFermer={() => montrer(null)} />)}
          style="flex: 1; height: 46px; border: 2px solid #8CC9A3; border-radius: 23px; background: #FFFFFF; color: #2E6B45; font-size: 15px; font-weight: 800"
        >
          Effacer
        </button>
      </div>
      {message && <span style="font-size: 13px; font-weight: 800; color: #2E6B45">{message}</span>}
    </div>
  );
}

function FeuilleEffacerSoucis(p: { onFermer: () => void }) {
  const { viderSoucis } = useCtx();
  return (
    <Feuille label="Effacer les soucis" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Effacer les soucis signalés ?</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">À faire une fois qu'ils sont envoyés à Mewen.</span>
      <div style="display: flex; gap: 10px; align-items: center">
        <BoutonSecondaire onClick={p.onFermer} style="flex: 1">
          Garder
        </BoutonSecondaire>
        <BoutonPrincipal
          style="flex: 1"
          onClick={() => {
            viderSoucis();
            p.onFermer();
          }}
        >
          Effacer
        </BoutonPrincipal>
      </div>
    </Feuille>
  );
}

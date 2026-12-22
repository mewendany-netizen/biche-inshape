/** Ce que plusieurs accueils partagent. */
import { BoutonRond, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';

export function MotDuJour(p: { texte: string; grand?: boolean }) {
  return (
    <div
      style={`background: #E2F1E6; border-radius: ${p.grand ? 24 : 20}px; padding: ${p.grand ? '14px 18px' : '10px 14px'}; display: flex; flex-direction: column; gap: ${p.grand ? 4 : 2}px`}
    >
      <Surtitre couleur="#2E6B45">Le mot du jour</Surtitre>
      <span style={`font-size: ${p.grand ? 16 : 15}px; font-weight: 700; line-height: ${p.grand ? 1.4 : 1.3}; color: #2D3436`}>
        {p.texte}
      </span>
    </div>
  );
}

export function BoutonReglages() {
  const { aller } = useCtx();
  return <BoutonRond label="Réglages" icone="reglages" onClick={() => aller({ nom: 'reglages' })} style="align-self: flex-start" />;
}

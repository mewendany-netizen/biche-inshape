import { useState } from 'preact/hooks';
import { BoutonPrincipal, BoutonSecondaire, Feuille } from '../../composants';
import { useCtx } from '../../contexte';
import type { PropsCarte } from './carte';

/** Tout effacer et repartir de zéro, avec 2 confirmations. */
export function ToutEffacer({ montrer }: PropsCarte) {
  return (
    <button
      onClick={() => montrer(<FeuilleEffacer onFermer={() => montrer(null)} />)}
      style="border: none; background: none; min-height: 44px; font-size: 14px; font-weight: 800; color: #4F5659; text-decoration: underline"
    >
      Tout effacer et repartir de zéro
    </button>
  );
}

function FeuilleEffacer(p: { onFermer: () => void }) {
  const { toutEffacer } = useCtx();
  const [sur, setSur] = useState(false);
  return (
    <Feuille label="Tout effacer" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">{sur ? 'Tu es sûre ?' : 'Tout effacer ?'}</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        {!sur
          ? "Séances, charges, notes, biche et réglages : tout s'en va de ce téléphone. L'app sera comme au premier jour. Pour garder une trace, exporte d'abord une copie."
          : 'Dernière question. Sans copie exportée, on ne peut pas revenir en arrière.'}
      </span>
      <BoutonPrincipal onClick={p.onFermer}>Garder mes données</BoutonPrincipal>
      <BoutonSecondaire
        onClick={() => {
          if (sur) toutEffacer();
          else setSur(true);
        }}
      >
        {sur ? 'Tout effacer' : 'Continuer'}
      </BoutonSecondaire>
    </Feuille>
  );
}

/** Changer la date de départ du programme. */
import { useState } from 'preact/hooks';
import { changerDateDeDepart } from '../../../moteur/reglages';
import { ajouterJours } from '../../../moteur/rythme';
import { BoutonPrincipal, Feuille } from '../../composants';
import { useCtx } from '../../contexte';

export function FeuilleDate(p: { onFermer: () => void }) {
  const { reel, majReel, aujourdhui } = useCtx();
  const [d, setD] = useState(reel.depart);
  // Au-delà de 2 ans, c'est une année mal tapée.
  const min = ajouterJours(aujourdhui, -730);
  const max = ajouterJours(aujourdhui, 730);
  const valable = /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= min && d <= max;
  const dejaCommence = reel.journal.length > 0;
  return (
    <Feuille label="Début du programme" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Début du programme</h2>
      <label>
        <span class="visuellement-cache">Date de départ</span>
        <input type="date" value={d} min={min} max={max} onInput={(ev) => setD((ev.currentTarget as HTMLInputElement).value)} />
      </label>
      {dejaCommence && (
        <span style="font-size: 14px; font-weight: 700; color: #6B4E00">
          Attention : les semaines du programme sont recomptées depuis cette date.
        </span>
      )}
      <BoutonPrincipal
        disabled={!valable}
        onClick={() => {
          majReel((a) => changerDateDeDepart(a, d));
          p.onFermer();
        }}
      >
        Valider
      </BoutonPrincipal>
    </Feuille>
  );
}

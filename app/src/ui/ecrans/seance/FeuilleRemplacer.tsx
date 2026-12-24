import { useState } from 'preact/hooks';
import { type Film, passerExo, remplacerDansFilm } from '../../../moteur/film';
import type { ExoPrepare } from '../../../moteur/preparation';
import { type MotifRemplacement, pasDisponible, proposerPasDisponible } from '../../../moteur/remplacement';
import { BoutonPrincipal, BoutonSecondaire, Feuille } from '../../composants';
import { useCtx } from '../../contexte';
import { EN_CAS_DE_DOULEUR } from '../../textes';
import { nomExo } from './morceaux';

/** « Remplacer » : la raison, puis l'app choisit l'exercice ; sans remplaçant, on peut le passer. */
export function FeuilleRemplacer(p: { film: Film; k: number; aller: (f: Film) => void; onFermer: () => void }) {
  const { app, maj } = useCtx();
  const [impossible, setImpossible] = useState(false);
  const x = p.film.preparee.exos[p.k] as ExoPrepare;
  const choisir = (motif: MotifRemplacement) => {
    const r = remplacerDansFilm(app, p.film, p.k, motif);
    if (!r) {
      // Rien ne le remplace, mais l'app retient quand même qu'il n'existe pas dans la salle.
      if (motif === 'absent') maj((a) => pasDisponible(a, x.item.exo));
      setImpossible(true);
      return;
    }
    maj(() => r.app);
    p.onFermer();
    p.aller(r.film);
  };
  const passer = () => {
    p.onFermer();
    p.aller(passerExo(p.film, p.k));
  };
  return (
    <Feuille label="Remplacer" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Remplacer {nomExo(x)}</h2>
      {impossible ? (
        <>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            Aucun exercice ne peut le remplacer aujourd'hui. Tu peux le passer.
          </span>
          <BoutonPrincipal onClick={passer}>Passer cet exercice</BoutonPrincipal>
        </>
      ) : (
        <>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            L'app propose un exercice qui vise les mêmes muscles, avec les mêmes séries.
          </span>
          <BoutonSecondaire onClick={() => choisir('prise')}>La machine est prise</BoutonSecondaire>
          <BoutonSecondaire onClick={() => choisir('douleur')}>J'ai mal</BoutonSecondaire>
          {proposerPasDisponible(app, x.item.exo) && (
            <BoutonSecondaire onClick={() => choisir('absent')}>Pas disponible dans ma salle</BoutonSecondaire>
          )}
          <span style="font-size: 14px; font-weight: 700; color: #4F5659">{EN_CAS_DE_DOULEUR}</span>
        </>
      )}
    </Feuille>
  );
}

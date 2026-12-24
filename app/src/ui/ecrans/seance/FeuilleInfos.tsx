import { exercice } from '../../../moteur/bibliotheque';
import type { ExoPrepare } from '../../../moteur/preparation';
import { BoutonPrincipal, Consignes, Feuille } from '../../composants';
import { minSec } from '../../dates';
import { detail } from '../../donnees/details';
import { Dessin, consignes } from '../../images';
import { EN_CAS_DE_DOULEUR } from '../../textes';

/** Le bouton « i » : la fiche complète de l'exercice, sans quitter la séance. */
export function FeuilleInfos(p: { x: ExoPrepare; reserve: string; onFermer: () => void }) {
  const ex = exercice(p.x.item.exo);
  const fourchette = ex.unite === 'secondes' ? `${ex.bas} à ${ex.haut} s` : `${ex.bas} à ${ex.haut} répétitions`;
  return (
    <Feuille label={`Infos : ${ex.nom}`} onFermer={p.onFermer}>
      <h2 style="font-size: 24px">{ex.nom}</h2>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        <div style="background: #DCEEFB; border-radius: 20px; height: 120px">
          <Dessin id={p.x.item.illustration} pose={0} mini label="Position de départ" />
        </div>
        <div style="background: #DCEEFB; border-radius: 20px; height: 120px">
          <Dessin id={p.x.item.illustration} pose={1} mini label="Position d'arrivée" />
        </div>
      </div>
      <Consignes liste={consignes(p.x.item.illustration)} />
      <p style="margin: 0; font-size: 16px; font-weight: 700; line-height: 1.45; color: #2D3436">{detail(ex.id)}</p>
      <ul style="margin: 0; padding-left: 20px; font-size: 15px; font-weight: 700; line-height: 1.5; color: #4F5659">
        <li>
          {p.x.item.series} séries de {fourchette}
          {ex.cote === 'jambe' ? ' par jambe' : ex.cote === 'bras' ? ' par bras' : ex.cote === 'cote' ? ' par côté' : ''}.
        </li>
        <li>Repos : {minSec(p.x.repos)}.</li>
        <li>
          Garde {p.reserve} répétition{p.reserve === '1' ? '' : 's'} en réserve.
        </li>
        {p.x.item.tempoLent && <li>Tempo lent : descente en 3 secondes.</li>}
        <li>Souffle pendant l'effort.</li>
        <li>{EN_CAS_DE_DOULEUR}</li>
      </ul>
      <BoutonPrincipal onClick={p.onFermer}>Compris</BoutonPrincipal>
    </Feuille>
  );
}

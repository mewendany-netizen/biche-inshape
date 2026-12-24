import type { Charge } from '../../../moteur/charges';
import { exercice } from '../../../moteur/bibliotheque';
import { dropsetFait } from '../../../moteur/film';
import { texteCharge } from '../../../moteur/textesCharges';
import { BoutonPrincipal, Surtitre } from '../../composants';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';
import { ZoneDessin } from '../../images';
import { type PropsEtape, nomExo, Tuile } from './morceaux';

/** Dropset : sans pause, charge plus légère, une seule fois. */
export function Dropset({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  const { app } = useCtx();
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const e = film.etape;
  if (e.t !== 'dropset') return null;
  const x = film.preparee.exos[e.exo];
  if (!x || !x.dropset) return null;
  return (
    <div class="ecran" style="gap: 16px">
      {haut}
      <ZoneDessin id={x.item.illustration} souple />
      <Surtitre couleur="#2F6E9E">{nomExo(x)} · dropset</Surtitre>
      <h1 style="font-size: 28px">Sans pause : baisse la charge</h1>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        <Tuile titre="Charge" valeur={charge(x.dropset)} jaune />
      </div>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        Continue jusqu'à 0 ou 1 répétition en réserve. Une seule fois
        {exercice(x.item.exo).cote === 'aucun' ? '' : ', une jambe puis l’autre'}.
      </span>
      <BoutonPrincipal onClick={() => aller(dropsetFait(film))} style="margin-top: auto">
        <Icone nom="check" taille={22} couleur="#FFFFFF" epaisseur={3} />
        Terminé
      </BoutonPrincipal>
      {feuilleQuitter}
    </div>
  );
}

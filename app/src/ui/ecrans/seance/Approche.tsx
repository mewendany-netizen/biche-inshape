import type { Charge } from '../../../moteur/charges';
import { etapeSuivante } from '../../../moteur/film';
import { texteCharge } from '../../../moteur/textesCharges';
import { BoutonPrincipal } from '../../composants';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';
import { ZoneDessin } from '../../images';
import { type PropsEtape, nomExo, Tuiles } from './morceaux';

/** Série d'approche : plus légère, non comptée. */
export function Approche({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  const { app } = useCtx();
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const e = film.etape;
  if (e.t !== 'approche') return null;
  const x = film.preparee.exos[e.exo];
  if (!x) return null;
  return (
    <div class="ecran" style="gap: 16px">
      {haut}
      <ZoneDessin id={x.item.illustration} souple />
      <div class="defile" style="gap: 16px; flex: 0 1 auto">
        <h1 style="font-size: 24px; line-height: 1.1">{nomExo(x)}</h1>
        <Tuiles
          charge={charge(x.approche[e.i] as Charge)}
          titreReps="Reps"
          reps="6"
          titreSerie="Approche"
          serie={`${e.i + 1}/${x.approche.length}`}
        />
        <span style="font-size: 15px; font-weight: 700; color: #4F5659">
          Série d'approche, non comptée : pour préparer la charge de travail.
        </span>
      </div>
      <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="margin-top: auto">
        <Icone nom="check" taille={22} couleur="#FFFFFF" epaisseur={3} />
        Fait
      </BoutonPrincipal>
      {feuilleQuitter}
    </div>
  );
}

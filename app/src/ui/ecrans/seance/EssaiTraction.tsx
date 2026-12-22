import { etapeSuivante } from '../../../moteur/film';
import { BoutonPrincipal, Surtitre } from '../../composants';
import { ZoneDessin } from '../../images';
import type { PropsEtape } from './morceaux';
/** Essai de traction sans aide (cycle 2) : rien à noter. */
export function EssaiTraction({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  return (
    <div class="ecran" style="gap: 16px">
      {haut}
      <ZoneDessin id="tractions-elastique" />
      <Surtitre couleur="#2F6E9E">Essai bonus</Surtitre>
      <h1 style="font-size: 28px">1 traction sans aide ?</h1>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Juste pour voir, sans élastique. Rien à noter.</span>
      <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="margin-top: auto">
        Continuer
      </BoutonPrincipal>
      {feuilleQuitter}
    </div>
  );
}

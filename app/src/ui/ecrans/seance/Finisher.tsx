import { etapeSuivante, passerFinisher } from '../../../moteur/film';
import { BoutonPrincipal, BoutonSecondaire } from '../../composants';
import { Etoile, Icone } from '../../icones';
import type { PropsEtape } from './morceaux';

/** « Dernier effort ! 7 min » : le finisher bras des semaines 3 à 8, qu'on peut passer. */
export function Finisher({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  return (
    <div class="ecran" style="gap: 14px">
      {haut}
      <Etoile haut={140} gauche={40} taille={18} couleur="#F7D46A" />
      <Etoile haut={300} droite={40} taille={12} couleur="#8CC9A3" />
      <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center">
        <div style="width: 150px; height: 150px; border-radius: 75px; background: #FCE7A8; display: flex; align-items: center; justify-content: center">
          <Icone nom="haltere" taille={80} couleur="#6B4E00" />
        </div>
        <h1 style="font-size: 36px">Dernier effort !</h1>
        <span style="font-family: Fredoka, sans-serif; font-size: 28px; font-weight: 600; color: #2A72B5">7 min</span>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Finisher bras, 2 répétitions en réserve.</span>
      </div>
      <div style="display: flex; gap: 12px">
        <BoutonSecondaire onClick={() => aller(passerFinisher(film))} style="flex: 1">
          Passer
        </BoutonSecondaire>
        <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="flex: 1.4">
          C'est parti
        </BoutonPrincipal>
      </div>
      {feuilleQuitter}
    </div>
  );
}

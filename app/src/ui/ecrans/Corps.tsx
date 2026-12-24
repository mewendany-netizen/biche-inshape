/** Mon corps : récap de la semaine sur la silhouette (maquette Corps). */
import { type Zone } from '../../moteur/bibliotheque';
import { recapDeLaSemaine } from '../../moteur/recap';
import { BarreOnglets, CARTE } from '../composants';
import { Icone } from '../icones';
import { useCtx } from '../contexte';
import { GRIS_ENTRETIEN, NIVEAUX, couleursDuRecap } from '../couleurs';
import { Silhouettes } from '../images';
import { labelRecap } from '../textes';

const PLURIEL: Record<Zone, string> = {
  fessiers: 'Fessiers un peu moins travaillés',
  bras: 'Bras un peu moins travaillés',
  dos: 'Dos un peu moins travaillé',
  epaules: 'Épaules un peu moins travaillées',
  abdos: 'Abdos un peu moins travaillés',
  pecs: 'Pecs un peu moins travaillés',
  jambes: 'Jambes un peu moins travaillées',
};

export function Corps() {
  const { app, aujourdhui, aller, avantDepart } = useCtx();
  if (avantDepart) {
    return (
      <div class="ecran">
        <h1 style="font-size: 30px">Mon corps</h1>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Le récap commence avec ta première séance.</span>
        <BarreOnglets actif="corps" />
      </div>
    );
  }
  const r = recapDeLaSemaine(app, aujourdhui);
  // Message sous la légende : zone prioritaire à rattraper (+1 série la semaine suivante), sinon la zone la moins
  // travaillée (les pecs au cycle 1, c'est prévu).
  let info: { titre: string; texte: string } | null = null;
  const z = r.aRattraper[0];
  if (r.seancesFaites === 0)
    info = { titre: 'Pas encore de séance cette semaine', texte: 'Les couleurs arrivent avec ta première séance.' };
  else if (z) info = { titre: PLURIEL[z], texte: 'Quelques séries passées : +1 série la semaine prochaine.' };
  else if (r.niveaux.pecs === 3 && r.semaine <= 13) info = { titre: PLURIEL.pecs, texte: "C'est prévu : ils montent au cycle 2." };
  else info = { titre: 'Tout est dans le plan', texte: 'Continue comme ça.' };
  return (
    <div class="ecran">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; flex-shrink: 0">
        <div style="display: flex; flex-direction: column; gap: 2px">
          <h1 style="font-size: 30px">Mon corps</h1>
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">Récap de la semaine {r.semaine}</span>
        </div>
        <button
          onClick={() => aller({ nom: 'focus' })}
          style="height: 44px; padding: 0 16px; border: none; border-radius: 22px; background: #FCE7A8; color: #4A3A00; font-size: 15px; font-weight: 800; display: flex; align-items: center; gap: 6px; flex-shrink: 0"
        >
          <Icone nom="cible" taille={18} epaisseur={2.2} />
          Focus du jour
        </button>
      </div>
      <div class="defile">
        <div
          style={`${CARTE}; padding: 16px 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; justify-items: center`}
        >
          <Silhouettes
            couleurs={couleursDuRecap(r)}
            labelFace={labelRecap(r, 'face')}
            labelDos={labelRecap(r, 'dos')}
            titres
            hauteur={290}
          />
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; height: 14px; border-radius: 7px; overflow: hidden" aria-hidden="true">
            {NIVEAUX.map((c) => (
              <span key={c} style={`flex: 1; background: ${c}`} />
            ))}
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: #4F5659">
            <span>Très sollicité</span>
            <span>Pas assez</span>
          </div>
          <span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: #4F5659">
            <span style={`width: 12px; height: 12px; border-radius: 6px; background: ${GRIS_ENTRETIEN}`} />
            Mollets : entretien
          </span>
        </div>
        {info && (
          <div style="background: #DCEEFB; border-radius: 20px; padding: 10px 14px; display: flex; flex-direction: column; gap: 2px">
            <span style="font-size: 15px; font-weight: 800; color: #24364A">{info.titre}</span>
            <span style="font-size: 14px; font-weight: 700; line-height: 1.35; color: #3D5A73">{info.texte}</span>
          </div>
        )}
      </div>
      <BarreOnglets actif="corps" />
    </div>
  );
}

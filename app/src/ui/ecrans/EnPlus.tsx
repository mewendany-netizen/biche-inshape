/** Choisir une séance en plus. */
import { useState } from 'preact/hooks';
import { dureeEstimee } from '../../moteur/duree';
import { CHOIX_EN_PLUS, type ChoixEnPlus, seanceEnPlus } from '../../moteur/seanceEnPlus';
import { BoutonPrincipal, Entete } from '../composants';
import { useCtx } from '../contexte';
import { texteDuree } from '../textes';

export function EnPlus() {
  const { app, aujourdhui, demarrer } = useCtx();
  const [choix, setChoix] = useState<ChoixEnPlus | null>(null);
  const seance = choix ? seanceEnPlus(app, aujourdhui, choix) : null;
  const vide = seance !== null && seance.blocs.length === 0;
  return (
    <div class="ecran" style="gap: 14px">
      <Entete titre="Séance en plus" />
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        Quelle partie du corps ? L'app prépare la séance avec tes charges. Elle compte dans ta semaine.
      </span>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        {CHOIX_EN_PLUS.map((c) => {
          const actif = choix === c.choix;
          return (
            <button
              key={c.choix}
              aria-pressed={actif}
              onClick={() => setChoix(c.choix)}
              style={`min-height: 52px; border-radius: 18px; background: ${actif ? '#2A72B5' : '#FFFFFF'}; color: ${actif ? '#FFFFFF' : '#2D3436'}; border: 2px solid ${actif ? '#2A72B5' : '#E6E1DA'}; font-size: 17px; font-weight: 800`}
            >
              {c.nom}
            </button>
          );
        })}
      </div>
      {seance && !vide && (
        <div style="background: #DCEEFB; border-radius: 20px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">
          <span style="font-size: 15px; font-weight: 800; color: #24364A">
            {seance.blocs.reduce((n, b) => n + b.items.length, 0)} exercices · {texteDuree(dureeEstimee(seance, 1, 4))}
          </span>
          <span style="font-size: 14px; font-weight: 700; line-height: 1.4; color: #3D5A73">
            Échauffement compris. Les règles de repos ne bloquent jamais : à toi de sentir.
          </span>
        </div>
      )}
      {vide && (
        <span style="font-size: 15px; font-weight: 700; color: #6B4E00">Pas d'exercice disponible pour cette zone cette semaine.</span>
      )}
      <BoutonPrincipal disabled={!seance || vide} onClick={() => seance && demarrer(seance, true)} style="margin-top: auto">
        Démarrer
      </BoutonPrincipal>
    </div>
  );
}

import type { SeancePlanifiee } from '../../../moteur/plan';
import { ajouterJours, lundiDe } from '../../../moteur/rythme';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';

/** Les 7 jours de la semaine : séance faite, aujourd'hui, prévue. */
export function SemaineEnBref({ plan }: { plan: SeancePlanifiee[] }) {
  const { app, aujourdhui } = useCtx();
  const lundi = lundiDe(aujourdhui);
  const faites = new Set(app.journal.map((j) => j.date));
  const prevues = new Set(plan.filter((p) => p.statut === 'a-venir').map((p) => p.date));
  return (
    <div style="display: flex; gap: 5px">
      {Array.from({ length: 7 }, (_, j) => {
        const d = ajouterJours(lundi, j);
        const nom = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][j];
        if (faites.has(d))
          return (
            <div
              key={j}
              style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #E2F1E6; color: #2E6B45"
            >
              <span style="font-size: 12px; font-weight: 800">{nom}</span>
              <Icone nom="check" taille={12} couleur="#1D5488" epaisseur={4} />
            </div>
          );
        if (d === aujourdhui)
          return (
            <div
              key={j}
              aria-current="date"
              style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #2A72B5; color: #FFFFFF"
            >
              <span style="font-size: 12px; font-weight: 800">{nom}</span>
              <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #FFFFFF" />
            </div>
          );
        if (prevues.has(d))
          return (
            <div
              key={j}
              style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 5px 0; border-radius: 14px; border: 2px solid #8CC9A3; color: #2D3436"
            >
              <span style="font-size: 12px; font-weight: 800">{nom}</span>
              <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #8CC9A3" />
            </div>
          );
        return (
          <div
            key={j}
            style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #F3F1EE; color: #5F676B"
          >
            <span style="font-size: 12px; font-weight: 700">{nom}</span>
            <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #E3DED8" />
          </div>
        );
      })}
    </div>
  );
}

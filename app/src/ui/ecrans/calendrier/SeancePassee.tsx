/** Séances passées d’un jour (maquette SeancePassee). */
import { NOM_SEANCE } from '../../../moteur/seances';
import { exercice } from '../../../moteur/bibliotheque';
import type { EntreeJournal } from '../../../moteur/etat';
import type { Materiel } from '../../../moteur/materiel';
import { type DateISO } from '../../../moteur/rythme';
import { texteCharge } from '../../../moteur/textesCharges';
import { CARTE_LEGERE, Entete } from '../../composants';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';
import { jourMois } from '../../dates';
import { texteDureeReelle } from '../../textes';

/** Les séances passées d'un jour (une, parfois plusieurs avec les séances en plus) : figées comme un journal. */
export function SeancePassee(p: { date: DateISO }) {
  const { app } = useCtx();
  const seances = app.journal.filter((x) => x.date === p.date);
  return (
    <div class="ecran" style="gap: 12px">
      <Entete titre={jourMois(p.date)} />
      <div class="defile" style="gap: 12px">
        {seances.map((j, k) => (
          <EntreePassee key={k} j={j} materiel={app.materiel} />
        ))}
        <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; color: #4F5659">
          <Icone nom="cadenas" taille={20} couleur="#5F676B" style="flex-shrink: 0" />
          {seances.length > 1 ? 'Séances enregistrées. Elles ne changent plus.' : 'Séance enregistrée. Elle ne change plus.'}
        </div>
      </div>
    </div>
  );
}

function EntreePassee({ j, materiel }: { j: EntreeJournal; materiel: Materiel }) {
  const series = j.exos.reduce((n, x) => n + x.faites, 0);
  const puce = 'font-size: 14px; font-weight: 800; background: #FFFFFF; color: #2E6B45; padding: 6px 12px; border-radius: 14px';
  return (
    <>
      <div style="background: #E2F1E6; border-radius: 28px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px">
        <h2 style="font-size: 26px">{NOM_SEANCE[j.seance]}</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 8px">
          {j.dureeMin ? <span style={puce}>{texteDureeReelle(j.dureeMin)}</span> : null}
          <span style={puce}>
            {series} série{series > 1 ? 's' : ''}
          </span>
          {j.ressenti && <span style={puce}>Ressenti : {j.ressenti}</span>}
          {j.allegee && <span style={puce}>Allégée</span>}
        </div>
      </div>
      <div style={`${CARTE_LEGERE}; padding: 4px 16px; display: flex; flex-direction: column`}>
        {j.exos.map((x, k) => {
          const premiere = x.series[0];
          const cibles = [...new Set(x.series.map((s) => s.cible))];
          const droite =
            x.faites === 0 ? 'Passé' : cibles.length === 1 ? `${x.faites} × ${cibles[0]}` : x.series.map((s) => s.cible).join(', ');
          const charge = premiere ? texteCharge(premiere.charge, materiel) : '';
          const avis = x.avis ? ` · ${x.avis}` : '';
          return (
            <div
              key={k}
              style={`padding: 12px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px; ${k > 0 ? 'border-top: 1px solid #EEEBE6' : ''}`}
            >
              <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
                <span style="font-size: 16px; font-weight: 800">{exercice(x.exo).nom}</span>
                <span style="font-size: 13px; font-weight: 700; color: #4F5659">
                  {charge}
                  {avis}
                </span>
              </span>
              <span style="font-size: 14px; font-weight: 800; color: #2E6B45; white-space: nowrap">{droite}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

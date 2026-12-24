/** Séance à venir : ce qui est prévu, et « La faire maintenant ». */
import { exercice } from '../../../moteur/bibliotheque';
import { dureeDe } from '../../../moteur/duree';
import { seanceDuJour } from '../../../moteur/focus';
import { planDeLaSemaine } from '../../../moteur/plan';
import { preparer } from '../../../moteur/preparation';
import { ajouterJours, lundiDe } from '../../../moteur/rythme';
import type { IdSeance } from '../../../moteur/seances';
import { semaineReelle } from '../../../moteur/semaine';
import { texteCharge } from '../../../moteur/textesCharges';
import { BoutonPrincipal, CARTE_LEGERE, Entete, Surtitre } from '../../composants';
import { IconePlay } from '../../icones';
import { useCtx } from '../../contexte';
import { jourMois } from '../../dates';
import { texteCible, texteDuree } from '../../textes';

/** Séance à venir : consultable, peut encore changer. */
export function SeancePrevue(p: { seance: IdSeance }) {
  const { app, aujourdhui, demarrer, focus } = useCtx();
  const plan = planDeLaSemaine(app, aujourdhui);
  const sp = plan.find((x) => x.seance.id === p.seance) ?? null;
  if (!sp)
    return (
      <div class="ecran">
        <Entete titre="Séance" />
      </div>
    );
  const s = seanceDuJour(app, sp.seance, focus, aujourdhui);
  const semaine = semaineReelle(app, aujourdhui).semaineProgramme;
  const prep = preparer(app, s, semaine, aujourdhui);
  const series = s.blocs.reduce((n, b) => n + b.items.reduce((k, i) => k + i.series, 0), 0);
  const puce = 'font-size: 14px; font-weight: 800; background: #FFFFFF; color: #6B4E00; padding: 6px 12px; border-radius: 14px';
  return (
    <div class="ecran" style="gap: 12px">
      <Entete titre={sp.date ? jourMois(sp.date) : 'Cette semaine'} />
      <div class="defile" style="gap: 12px">
        <div style="background: #FFF1C9; border-radius: 28px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px">
          <h2 style="font-size: 26px">{s.nom}</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            <span style={puce}>{texteDuree(dureeDe(app, s, aujourdhui))}</span>
            <span style={puce}>{series} séries</span>
            {s.allegee && <span style={puce}>Allégée</span>}
          </div>
        </div>
        {s.ajustements.length > 0 && (
          <div style="background: #FCE7A8; border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
            <Surtitre couleur="#4A3A00">Séance ajustée</Surtitre>
            {s.ajustements.map((t, k) => (
              <span key={k} style="font-size: 14px; font-weight: 700; color: #4A3A00">
                {t}
              </span>
            ))}
          </div>
        )}
        <div style={`${CARTE_LEGERE}; padding: 4px 16px; display: flex; flex-direction: column`}>
          {prep.exos.map((x, k) => {
            const d = x.deroulement;
            const s1 = d.series[d.series.length - 1] ?? d.series[0];
            return (
              <div
                key={k}
                style={`padding: 12px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px; ${k > 0 ? 'border-top: 1px solid #EEEBE6' : ''}`}
              >
                <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
                  <span style="font-size: 16px; font-weight: 800">
                    {exercice(x.item.exo).nom}
                    {x.item.leste ? ' lesté' : ''}
                  </span>
                  <span style="font-size: 13px; font-weight: 700; color: #4F5659">
                    {d.calibrage ? 'Séance test' : s1 ? texteCharge(s1.charge, app.materiel) : ''}
                    {x.paire !== null ? ' · superset' : ''}
                  </span>
                </span>
                <span style="font-size: 14px; font-weight: 800; color: #6B4E00; white-space: nowrap">
                  {x.item.series} × {s1 ? texteCible(x.item.exo, s1.cible).replace(' reps', '') : ''}
                </span>
              </div>
            );
          })}
        </div>
        <span style="font-size: 14px; font-weight: 700; color: #4F5659">Prévue · peut encore changer.</span>
      </div>
      {(sp.statut === 'aujourdhui' || sp.statut === 'a-venir' || sp.statut === 'a-placer') &&
        sp.date !== null &&
        sp.date < ajouterJours(lundiDe(aujourdhui), 7) && (
          <BoutonPrincipal onClick={() => demarrer(sp.seance)} style="flex-shrink: 0">
            <IconePlay />
            {sp.statut === 'aujourdhui' ? 'Démarrer' : 'La faire maintenant'}
          </BoutonPrincipal>
        )}
      {sp.statut === 'a-placer' && (
        <BoutonPrincipal onClick={() => demarrer(sp.seance)} style="flex-shrink: 0">
          <IconePlay />
          La faire maintenant
        </BoutonPrincipal>
      )}
    </div>
  );
}

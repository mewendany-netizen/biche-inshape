import { useState } from 'preact/hooks';
import type { SeancePlanifiee } from '../../../moteur/plan';
import type { SemaineAVenir } from '../../../moteur/prevision';
import { type DateISO, chronologie, lundiDe } from '../../../moteur/rythme';
import { CARTE_LEGERE } from '../../composants';
import { useCtx } from '../../contexte';
import { INITIALES_JOURS, jourMois, moisAnnee } from '../../dates';
import { Icone } from '../../icones';

function joursDuMois(a: number, m: number): DateISO[] {
  const res: DateISO[] = [];
  const n = new Date(Date.UTC(a, m, 0)).getUTCDate();
  for (let j = 1; j <= n; j++) res.push(`${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`);
  return res;
}

/** Le mois : séances faites (à toucher pour les relire), prévues, 4 prochaines semaines en pâle, semaine du programme. */
export function Mois({ plan, suite }: { plan: SeancePlanifiee[]; suite: SemaineAVenir[] }) {
  const { app, aujourdhui, avantDepart } = useCtx();
  const [a0, m0] = aujourdhui.split('-').map(Number) as [number, number];
  const [mois, setMois] = useState({ a: a0, m: m0 });
  const jours = joursDuMois(mois.a, mois.m);
  const premier = jours[0] as DateISO;
  const decalage = (new Date(`${premier}T12:00:00Z`).getUTCDay() + 6) % 7;
  const faites = new Set(app.journal.map((j) => j.date));
  const prevues = new Set(plan.filter((p) => p.statut === 'a-venir' || p.statut === 'aujourdhui').map((p) => p.date));
  const plusTard = new Set(suite.flatMap((s) => s.seances.map((x) => x.date)));
  const chrono = avantDepart
    ? []
    : chronologie(
        app.depart,
        app.journal.map((j) => j.date),
        aujourdhui,
      );
  const numero = new Map(chrono.map((s) => [s.lundi, s.statut === 'fin' ? null : s.semaineProgramme]));
  for (const s of suite) if (!numero.has(s.lundi)) numero.set(s.lundi, s.semaineProgramme);
  const lignes: (DateISO | null)[][] = [];
  const cases: (DateISO | null)[] = [...Array.from({ length: decalage }, () => null), ...jours];
  while (cases.length % 7 !== 0) cases.push(null);
  for (let k = 0; k < cases.length; k += 7) lignes.push(cases.slice(k, k + 7));
  const changer = (d: number) =>
    setMois(({ a, m }) => (m + d < 1 ? { a: a - 1, m: 12 } : m + d > 12 ? { a: a + 1, m: 1 } : { a, m: m + d }));
  const flecheMois = (label: string, d: number, icone: 'retour' | 'droite') => (
    <button
      aria-label={label}
      onClick={() => changer(d)}
      style="width: 44px; height: 44px; border: none; border-radius: 22px; background: #F3F1EE; display: flex; align-items: center; justify-content: center; padding: 0"
    >
      <Icone nom={icone} taille={18} couleur="#2D3436" epaisseur={2.4} />
    </button>
  );
  return (
    <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 12px`}>
      <div style="display: flex; justify-content: space-between; align-items: center">
        {flecheMois('Mois précédent', -1, 'retour')}
        <h2 style="font-size: 20px">{moisAnnee(mois.a, mois.m)}</h2>
        {flecheMois('Mois suivant', 1, 'droite')}
      </div>
      <div style="display: grid; grid-template-columns: 22px repeat(7, minmax(0, 1fr)); gap: 4px; align-items: center">
        <span />
        {INITIALES_JOURS.map((l, k) => (
          <span key={k} style="text-align: center; font-size: 12px; font-weight: 800; color: #5F676B">
            {l}
          </span>
        ))}
        {lignes.map((l, k) => {
          const premierJour = l.find((d) => d !== null) ?? null;
          const n = premierJour ? numero.get(lundiDe(premierJour)) : undefined;
          return [
            <span
              key={`n${k}`}
              aria-label={n ? `Semaine ${n} du programme` : undefined}
              style="font-size: 11px; font-weight: 800; color: #8A9296; text-align: center"
            >
              {n ? `S${n}` : ''}
            </span>,
            ...l.map((d, j) =>
              d === null ? (
                <span key={`${k}-${j}`} />
              ) : (
                <Jour key={d} d={d} fait={faites.has(d)} prevu={prevues.has(d)} plusTard={plusTard.has(d)} />
              ),
            ),
          ];
        })}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; font-weight: 700; color: #4F5659">
        <span style="display: flex; align-items: center; gap: 6px">
          <span style="width: 12px; height: 12px; border-radius: 4px; background: #E2F1E6" />
          Faite
        </span>
        <span style="display: flex; align-items: center; gap: 6px">
          <span style="width: 12px; height: 12px; border-radius: 4px; background: #2A72B5" />
          Aujourd'hui
        </span>
        <span style="display: flex; align-items: center; gap: 6px">
          <span style="width: 12px; height: 12px; border-radius: 4px; box-shadow: inset 0 0 0 2px #8CC9A3" />
          Prévue
        </span>
        {suite.length > 0 && (
          <span style="display: flex; align-items: center; gap: 6px">
            <span style={`width: 12px; height: 12px; border-radius: 4px; box-sizing: border-box; ${BORD_PLUS_TARD}`} />
            Si tu gardes ce rythme
          </span>
        )}
      </div>
    </div>
  );
}

/** Séances des prochaines semaines : en pâle, car elles peuvent bouger. */
const BORD_PLUS_TARD = 'border: 2px dashed #A9D6BA';

function Jour({ d, fait, prevu, plusTard }: { d: DateISO; fait: boolean; prevu: boolean; plusTard: boolean }) {
  const { aujourdhui, aller } = useCtx();
  const num = Number(d.slice(8));

  const auj = d === aujourdhui;

  const base =
    'height: 40px; border-radius: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 15px; padding: 0; gap: 1px';
  if (fait)
    return (
      <button
        aria-label={`${jourMois(d)} : séance faite`}
        onClick={() => aller({ nom: 'seance-passee', date: d })}
        style={`${base}; border: ${auj ? '2px solid #2A72B5' : 'none'}; background: #E2F1E6; color: #2E6B45; font-weight: 800`}
      >
        {num}
        <Icone nom="check" taille={10} couleur="#1D5488" epaisseur={4} />
      </button>
    );
  if (auj)
    return (
      <span aria-current="date" style={`${base}; background: #2A72B5; color: #FFFFFF; font-weight: 800`}>
        {num}
        {prevu && <span style="width: 6px; height: 6px; border-radius: 3px; background: #FFFFFF" />}
      </span>
    );
  if (prevu)
    return (
      <span
        role="img"
        aria-label={`${jourMois(d)} : séance prévue`}
        style={`${base}; box-shadow: inset 0 0 0 2px #8CC9A3; color: #2D3436; font-weight: 800`}
      >
        {num}
        <span style="width: 6px; height: 6px; border-radius: 3px; background: #8CC9A3" />
      </span>
    );
  if (plusTard)
    return (
      <span
        role="img"
        aria-label={`${jourMois(d)} : séance prévue si tu gardes ce rythme`}
        style={`${base}; ${BORD_PLUS_TARD}; box-sizing: border-box; color: #4F5659; font-weight: 700`}
      >
        {num}
      </span>
    );
  return <span style={`${base}; color: #4F5659; font-weight: 700`}>{num}</span>;
}

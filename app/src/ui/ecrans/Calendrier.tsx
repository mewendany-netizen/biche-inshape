/** Calendrier : le mois, et les séances de la semaine (maquette Calendrier). */
import { useState } from 'preact/hooks';
import { dureeDe } from '../../moteur/duree';
import { seancesFaites } from '../../moteur/etat';
import { planDeLaSemaine } from '../../moteur/plan';
import { type DateISO, chronologie, lundiDe } from '../../moteur/rythme';
import { semaineReelle } from '../../moteur/semaine';
import { CARTE_LEGERE, Entete, Surtitre } from '../composants';
import { Icone } from '../icones';
import { useCtx } from '../contexte';
import { INITIALES_JOURS, jourCourt, jourMois, moisAnnee } from '../dates';
import { texteDuree } from '../textes';

function joursDuMois(a: number, m: number): DateISO[] {
  const res: DateISO[] = [];
  const n = new Date(Date.UTC(a, m, 0)).getUTCDate();
  for (let j = 1; j <= n; j++) res.push(`${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`);
  return res;
}

export function Calendrier() {
  const { app, aujourdhui, aller, avantDepart } = useCtx();
  const [a0, m0] = aujourdhui.split('-').map(Number) as [number, number];
  const [mois, setMois] = useState({ a: a0, m: m0 });
  const jours = joursDuMois(mois.a, mois.m);
  const premier = jours[0] as DateISO;
  const decalage = (new Date(`${premier}T12:00:00Z`).getUTCDay() + 6) % 7;
  const faites = new Set(app.journal.map((j) => j.date));
  const plan = avantDepart ? [] : planDeLaSemaine(app, aujourdhui);
  const prevues = new Set(plan.filter((p) => p.statut === 'a-venir' || p.statut === 'aujourdhui').map((p) => p.date));
  const chrono = avantDepart
    ? []
    : chronologie(
        app.depart,
        app.journal.map((j) => j.date),
        aujourdhui,
      );
  const numero = new Map(chrono.map((s) => [s.lundi, s.statut === 'fin' ? null : s.semaineProgramme]));
  const lignes: (DateISO | null)[][] = [];
  const cases: (DateISO | null)[] = [...Array.from({ length: decalage }, () => null), ...jours];
  while (cases.length % 7 !== 0) cases.push(null);
  for (let k = 0; k < cases.length; k += 7) lignes.push(cases.slice(k, k + 7));
  const changer = (d: number) =>
    setMois(({ a, m }) => (m + d < 1 ? { a: a - 1, m: 12 } : m + d > 12 ? { a: a + 1, m: 1 } : { a, m: m + d }));
  const sr = avantDepart ? null : semaineReelle(app, aujourdhui);
  const lundi = lundiDe(aujourdhui);
  const enPlus = seancesFaites(app, lundi).filter((j) => j.enPlus);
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
    <div class="ecran">
      <Entete titre="Calendrier" />
      <div class="defile">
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
                ...l.map((d, j) => {
                  if (d === null) return <span key={`${k}-${j}`} />;
                  const num = Number(d.slice(8));
                  const fait = faites.has(d);
                  const auj = d === aujourdhui;
                  const prevu = prevues.has(d);
                  const base =
                    'height: 40px; border-radius: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 15px; padding: 0; gap: 1px';
                  if (fait)
                    return (
                      <button
                        key={d}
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
                      <span key={d} aria-current="date" style={`${base}; background: #2A72B5; color: #FFFFFF; font-weight: 800`}>
                        {num}
                        {prevu && <span style="width: 6px; height: 6px; border-radius: 3px; background: #FFFFFF" />}
                      </span>
                    );
                  if (prevu)
                    return (
                      <span key={d} style={`${base}; box-shadow: inset 0 0 0 2px #8CC9A3; color: #2D3436; font-weight: 800`}>
                        {num}
                        <span style="width: 6px; height: 6px; border-radius: 3px; background: #8CC9A3" />
                      </span>
                    );
                  return (
                    <span key={d} style={`${base}; color: #4F5659; font-weight: 700`}>
                      {num}
                    </span>
                  );
                }),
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
          </div>
        </div>
        {sr && (
          <>
            <Surtitre>
              {sr.statut === 'fin'
                ? 'Programme terminé · 25 semaines'
                : `Cette semaine · semaine ${sr.semaineProgramme} du programme${sr.reprise ? ' (reprise)' : ''}`}
            </Surtitre>
            <div style="display: flex; flex-direction: column; gap: 8px">
              {plan.map((p) => {
                const date = p.date;
                const decalee = app.decisions.some((x) => x.lundi === lundi && x.seance === p.seance.id && x.date !== null);
                const titre = `${date ? `${jourCourt(date)} · ` : ''}${p.seance.nom}${p.seance.facultative ? ' (facultative)' : ''}`;
                if (p.statut === 'aujourdhui')
                  return (
                    <button
                      key={p.seance.id}
                      onClick={() => aller({ nom: 'seance-prevue', seance: p.seance.id })}
                      style="border: none; background: #2A72B5; border-radius: 24px; color: #FFFFFF; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; text-align: left"
                    >
                      <span style="display: flex; flex-direction: column">
                        <span style="font-size: 16px; font-weight: 800">{titre}</span>
                        <span style="font-size: 13px; font-weight: 700">
                          Aujourd'hui · {texteDuree(dureeDe(app, p.seance, aujourdhui))}
                        </span>
                      </span>
                      <Icone nom="droite" couleur="#FFFFFF" />
                    </button>
                  );
                const detail =
                  p.statut === 'faite'
                    ? `Faite${p.entree?.ressenti ? ` · ressenti ${p.entree.ressenti}` : ''}`
                    : p.statut === 'a-venir'
                      ? decalee
                        ? 'Décalée · peut encore changer'
                        : 'Prévue · peut encore changer'
                      : p.statut === 'manquee'
                        ? 'Manquée'
                        : p.statut === 'sautee'
                          ? 'Sautée, sans rattrapage'
                          : 'À placer · pas de jour libre';
                const cliquable = p.statut === 'faite' || p.statut === 'a-venir' || p.statut === 'a-placer';
                return (
                  <button
                    key={p.seance.id}
                    disabled={!cliquable}
                    onClick={() =>
                      p.statut === 'faite' && p.entree
                        ? aller({ nom: 'seance-passee', date: p.entree.date })
                        : aller({ nom: 'seance-prevue', seance: p.seance.id })
                    }
                    style={`${CARTE_LEGERE}; border: none; color: #2D3436; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; text-align: left; opacity: ${p.statut === 'sautee' ? 0.6 : 1}`}
                  >
                    <span style="display: flex; flex-direction: column">
                      <span style="font-size: 16px; font-weight: 800">{titre}</span>
                      <span style="font-size: 13px; font-weight: 700; color: #4F5659">{detail}</span>
                    </span>
                    {cliquable && <Icone nom="droite" couleur="#2D3436" />}
                  </button>
                );
              })}
              {enPlus.map((j, k) => (
                <button
                  key={`ep-${k}`}
                  onClick={() => aller({ nom: 'seance-passee', date: j.date })}
                  style={`${CARTE_LEGERE}; border: none; color: #2D3436; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; text-align: left`}
                >
                  <span style="display: flex; flex-direction: column">
                    <span style="font-size: 16px; font-weight: 800">{jourCourt(j.date)} · Séance en plus</span>
                    <span style="font-size: 13px; font-weight: 700; color: #4F5659">
                      Faite{j.ressenti ? ` · ressenti ${j.ressenti}` : ''}
                    </span>
                  </span>
                  <Icone nom="droite" couleur="#2D3436" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

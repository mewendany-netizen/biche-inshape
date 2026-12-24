import { dureeDe } from '../../../moteur/duree';
import { seancesFaites } from '../../../moteur/etat';
import type { SeancePlanifiee } from '../../../moteur/plan';
import { lundiDe } from '../../../moteur/rythme';
import { semaineReelle } from '../../../moteur/semaine';
import { CARTE_LEGERE, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { jourCourt } from '../../dates';
import { Icone } from '../../icones';
import { texteDuree } from '../../textes';

/** Les séances de la semaine en cours : faites, prévues, sautées, en plus. */
export function Semaine({ plan }: { plan: SeancePlanifiee[] }) {
  const { app, aujourdhui, aller } = useCtx();
  const sr = semaineReelle(app, aujourdhui);
  const enPlus = seancesFaites(app, lundiDe(aujourdhui)).filter((j) => j.enPlus);
  return (
    <>
      <Surtitre>
        {sr.statut === 'fin'
          ? 'Programme terminé · 25 semaines'
          : `Cette semaine · semaine ${sr.semaineProgramme} du programme${sr.reprise ? ' (reprise)' : ''}`}
      </Surtitre>
      <div style="display: flex; flex-direction: column; gap: 8px">
        {plan.map((p) => (
          <LignePrevue key={p.seance.id} p={p} />
        ))}
        {enPlus.map((j, k) => (
          <button
            key={`ep-${k}`}
            onClick={() => aller({ nom: 'seance-passee', date: j.date })}
            style={`${CARTE_LEGERE}; border: none; color: #2D3436; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; text-align: left`}
          >
            <span style="display: flex; flex-direction: column">
              <span style="font-size: 16px; font-weight: 800">{jourCourt(j.date)} · Séance en plus</span>
              <span style="font-size: 13px; font-weight: 700; color: #4F5659">Faite{j.ressenti ? ` · ressenti ${j.ressenti}` : ''}</span>
            </span>
            <Icone nom="droite" couleur="#2D3436" />
          </button>
        ))}
      </div>
    </>
  );
}

function texteStatut(p: SeancePlanifiee, decalee: boolean): string {
  switch (p.statut) {
    case 'faite':
      return `Faite${p.entree?.ressenti ? ` · ressenti ${p.entree.ressenti}` : ''}`;
    case 'a-venir':
      return decalee ? 'Décalée · peut encore changer' : 'Prévue · peut encore changer';
    case 'manquee':
      return 'Manquée';
    case 'sautee':
      return 'Sautée, sans rattrapage';
    default:
      return 'Pas de jour libre cette semaine';
  }
}

function LignePrevue({ p }: { p: SeancePlanifiee }) {
  const { app, aujourdhui, aller } = useCtx();
  const lundi = lundiDe(aujourdhui);
  const date = p.date;
  const decalee = app.decisions.some((x) => x.lundi === lundi && x.seance === p.seance.id && x.date !== null);
  const titre = `${date ? `${jourCourt(date)} · ` : ''}${p.seance.nom}${p.seance.facultative ? ' (facultative)' : ''}`;
  if (p.statut === 'aujourdhui')
    return (
      <button
        onClick={() => aller({ nom: 'seance-prevue', seance: p.seance.id })}
        style="border: none; background: #2A72B5; border-radius: 24px; color: #FFFFFF; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; text-align: left"
      >
        <span style="display: flex; flex-direction: column">
          <span style="font-size: 16px; font-weight: 800">{titre}</span>
          <span style="font-size: 13px; font-weight: 700">Aujourd'hui · {texteDuree(dureeDe(app, p.seance, aujourdhui))}</span>
        </span>
        <Icone nom="droite" couleur="#FFFFFF" />
      </button>
    );
  const detail = texteStatut(p, decalee);
  const cliquable = p.statut === 'faite' || p.statut === 'a-venir' || p.statut === 'a-placer';
  return (
    <button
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
}

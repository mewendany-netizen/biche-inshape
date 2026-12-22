import { useState } from 'preact/hooks';
import { dureeDe } from '../../../moteur/duree';
import { seanceDuJour } from '../../../moteur/focus';
import { type SeancePlanifiee, biche, citationDuJour } from '../../../moteur/plan';
import type { DateISO } from '../../../moteur/rythme';
import { NOM_SEANCE, type Seance, zonesDeLaSeance } from '../../../moteur/seances';
import { BarreOnglets, BoutonPrincipal, CARTE, CARTE_LEGERE, Feuille, Surtitre } from '../../composants';
import { Etoile, IconePlay } from '../../icones';
import { useCtx } from '../../contexte';
import { jourCourt } from '../../dates';
import { citation } from '../../donnees/citations';
import { Biche } from '../../images';
import { NOM_ZONE_COURT, texteDuree } from '../../textes';
import { BoutonReglages, MotDuJour } from './morceaux';
import { Questions } from './Questions';
import { Rappels } from './Rappels';
import { SemaineEnBref } from './SemaineEnBref';

/** Accueil un jour de séance (maquette Main). `s0` : la séance prévue, avant le focus du jour. */
export function JourDeSeance({ plan, s0, entete }: { plan: SeancePlanifiee[]; s0: Seance; entete: string }) {
  const { app, aujourdhui, aller, demarrer, focus } = useCtx();
  const [ajustements, setAjustements] = useState<string[] | null>(null);
  const b = biche(app, aujourdhui);
  const mot = citation(citationDuJour(app, aujourdhui));
  const s = seanceDuJour(app, s0, focus, aujourdhui);
  const zones = zonesDeLaSeance(s)
    .map((z) => NOM_ZONE_COURT[z])
    .join(' · ');
  const derniere =
    [...app.journal]
      .filter((j) => j.date <= aujourdhui)
      .sort((x, y) => (x.date < y.date ? -1 : 1))
      .pop() ?? null;
  const avenir =
    plan.filter((p) => p.statut === 'a-venir' && p.date !== null).sort((x, y) => ((x.date as string) < (y.date as string) ? -1 : 1))[0] ??
    null;
  return (
    <div class="ecran">
      <Etoile haut={70} droite={130} taille={12} couleur="#F7D46A" />
      <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0">
        <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0">
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">{entete}</span>
          <h1 style="font-size: 30px">Coucou Yléna</h1>
        </div>
        <button
          aria-label="Voir ma biche"
          onClick={() => aller({ nom: 'biche' })}
          style="display: block; border: none; padding: 0; border-radius: 20px; background: #FCE7A8"
        >
          <Biche palier={b.palier} taille={60} />
        </button>
        <BoutonReglages />
      </div>
      <div class="defile">
        <Rappels />
        <div style={`${CARTE}; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px`}>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
            <Surtitre>Séance du jour</Surtitre>
            <span style="font-size: 13px; font-weight: 700; color: #24577E; background: #DCEEFB; padding: 4px 10px; border-radius: 12px; white-space: nowrap">
              {texteDuree(dureeDe(app, s, aujourdhui))}
            </span>
          </div>
          <button
            onClick={() => aller({ nom: 'seance-prevue', seance: s.id })}
            style="border: none; background: none; padding: 0; text-align: left; display: flex; flex-direction: column; gap: 2px; color: #2D3436"
          >
            <h2 style="font-size: 24px">{s.nom}</h2>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{zones}</span>
          </button>
          {s.ajustements.length > 0 && (
            <button
              onClick={() => setAjustements(s.ajustements)}
              style="align-self: flex-start; border: none; font-size: 13px; font-weight: 800; color: #4A3A00; background: #FCE7A8; padding: 6px 12px; border-radius: 12px"
            >
              Séance ajustée · pourquoi ?
            </button>
          )}
          <BoutonPrincipal onClick={() => demarrer(s0)} style="height: 52px; margin-top: 2px; border-radius: 26px">
            <IconePlay />
            Démarrer
          </BoutonPrincipal>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <h2 style="font-size: 18px">Mon calendrier</h2>
            <button
              onClick={() => aller({ nom: 'calendrier' })}
              style="border: none; background: none; color: #2A72B5; font-size: 14px; font-weight: 800; padding: 6px 0"
            >
              Tout voir
            </button>
          </div>
          <SemaineEnBref plan={plan} />
          <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
            <button
              disabled={!derniere}
              onClick={() => derniere && aller({ nom: 'seance-passee', date: derniere.date })}
              style="border: none; text-align: left; color: #2D3436; background: #DCEEFB; border-radius: 18px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; opacity: 1"
            >
              <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: #24577E">
                Passées
              </span>
              <span style="font-size: 15px; font-weight: 800">
                {derniere ? `${jourCourt(derniere.date)} · ${NOM_SEANCE[derniere.seance]}` : 'Aucune encore'}
              </span>
              <span style="font-size: 13px; font-weight: 700; color: #3D5A73">
                {derniere ? (derniere.ressenti ? `Ressenti : ${derniere.ressenti}` : 'Faite') : "C'est parti !"}
              </span>
            </button>
            <button
              disabled={!avenir}
              onClick={() => avenir && aller({ nom: 'seance-prevue', seance: avenir.seance.id })}
              style="border: none; text-align: left; color: #2D3436; background: #FFF1C9; border-radius: 18px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; opacity: 1"
            >
              <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: #6B4E00">
                À venir
              </span>
              <span style="font-size: 15px; font-weight: 800">
                {avenir ? `${jourCourt(avenir.date as DateISO)} · ${avenir.seance.nom}` : 'Rien cette semaine'}
              </span>
              <span style="font-size: 13px; font-weight: 700; color: #6B5A2A">
                {avenir ? texteDuree(dureeDe(app, avenir.seance, aujourdhui)) : 'Repos bien mérité'}
              </span>
            </button>
          </div>
        </div>
        <MotDuJour texte={mot} />
      </div>
      <BarreOnglets actif="accueil" />
      <Questions />
      {ajustements && (
        <Feuille label="Séance ajustée" onFermer={() => setAjustements(null)}>
          <Surtitre>Séance ajustée</Surtitre>
          <ul style="margin: 0; padding-left: 20px; font-size: 16px; font-weight: 700; line-height: 1.45; color: #2D3436">
            {ajustements.map((t, k) => (
              <li key={k}>{t}</li>
            ))}
          </ul>
          <BoutonPrincipal onClick={() => setAjustements(null)}>Compris</BoutonPrincipal>
        </Feuille>
      )}
    </div>
  );
}

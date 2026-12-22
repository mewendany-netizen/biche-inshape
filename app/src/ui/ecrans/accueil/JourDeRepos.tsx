import { biche, citationDuJour, prochaineSeance } from '../../../moteur/plan';
import { ajouterJours, lundiDe } from '../../../moteur/rythme';
import { BarreOnglets, CARTE_LEGERE, STYLE_SECONDAIRE, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { jourCourt } from '../../dates';
import { citation } from '../../donnees/citations';
import { Biche } from '../../images';
import { BoutonReglages, MotDuJour } from './morceaux';
import { Questions } from './Questions';
import { Rappels } from './Rappels';

/** Accueil un jour de repos, ou quand la séance est faite (maquette AccueilRepos). */
export function JourDeRepos({ entete }: { entete: string }) {
  const { app, aujourdhui, aller, demarrer } = useCtx();
  const b = biche(app, aujourdhui);
  const mot = citation(citationDuJour(app, aujourdhui));
  const faiteAujourdhui = app.journal.some((j) => j.date === aujourdhui);
  const prochaine = prochaineSeance(app, aujourdhui);
  const titre = faiteAujourdhui ? 'Séance faite !' : 'Jour de repos';
  const sous = faiteAujourdhui
    ? 'Ta biche est fière. Tes muscles grandissent.'
    : b.eveillee
      ? 'Ta biche est prête. Tes muscles aussi.'
      : 'Ta biche dort. Tes muscles grandissent.';
  const dateProchaine = prochaine?.date ?? null;
  return (
    <div class="ecran" style="gap: 12px; padding-top: calc(24px + env(safe-area-inset-top))">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-shrink: 0">
        <div style="display: flex; flex-direction: column; gap: 2px">
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">{entete}</span>
          <h1 style="font-size: 30px">Coucou Yléna</h1>
        </div>
        <BoutonReglages />
      </div>
      <div class="defile" style="gap: 12px">
        <Rappels />
        <button
          onClick={() => aller({ nom: 'biche' })}
          aria-label="Voir ma biche"
          style="border: none; background: #DCEEFB; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #2D3436"
        >
          <Biche palier={b.palier} dort={!b.eveillee && !faiteAujourdhui} taille={128} />
          <h2 style="font-size: 24px">{titre}</h2>
          <span style="font-size: 15px; font-weight: 700; color: #3D5A73; text-align: center">{sous}</span>
        </button>
        <div style={`${CARTE_LEGERE}; padding: 10px 16px 12px; display: flex; flex-direction: column; gap: 2px`}>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <Surtitre>Prochaine séance</Surtitre>
            <button
              onClick={() => aller({ nom: 'calendrier' })}
              style="border: none; background: none; color: #2A72B5; font-size: 14px; font-weight: 800; padding: 8px 0"
            >
              Calendrier
            </button>
          </div>
          {prochaine ? (
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
              <span style="font-size: 17px; font-weight: 800; min-width: 0">
                {dateProchaine ? `${jourCourt(dateProchaine)} · ` : ''}
                {prochaine.seance.nom}
              </span>
              {(dateProchaine === null || dateProchaine < ajouterJours(lundiDe(aujourdhui), 7)) && (
                <button
                  onClick={() => demarrer(prochaine.seance)}
                  style="height: 40px; padding: 0 14px; border: none; border-radius: 20px; background: #2A72B5; color: #FFFFFF; font-size: 14px; font-weight: 800; white-space: nowrap; flex-shrink: 0"
                >
                  Maintenant
                </button>
              )}
            </div>
          ) : (
            <span style="font-size: 17px; font-weight: 800">Semaine terminée. Bravo !</span>
          )}
        </div>
        <button onClick={() => aller({ nom: 'en-plus' })} style={STYLE_SECONDAIRE}>
          + Faire une séance en plus
        </button>
        <MotDuJour texte={mot} grand />
      </div>
      <BarreOnglets actif="accueil" />
      <Questions />
    </div>
  );
}

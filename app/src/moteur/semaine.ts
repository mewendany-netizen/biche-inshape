/**
 * La semaine en cours : semaine du programme, formule 3 ou 4 séances, critères, rattrapage, semaine légère, bilan.
 */
import { type EtatApp, contexteDeLaSemaine, seancesDeLaSemaine, semaineReelle } from './app';
import { type Zone } from './bibliotheque';
import { type Seance, contexte, semaineType } from './programme';
import { type DateISO, ajouterJours, lundiDe } from './rythme';

export function semaineDuProgramme(app: EtatApp, aujourdhui: DateISO): number {
  return semaineReelle(app, aujourdhui).semaineProgramme;
}

/** Les séances de référence de la semaine (celles de la semaine 25 une fois le programme fini). */
export function seancesDeReference(app: EtatApp, aujourdhui: DateISO): Seance[] {
  const l = seancesDeLaSemaine(app, aujourdhui);
  return l.length > 0 ? l : semaineType(contexte(25, { formule: contexteDeLaSemaine(app, aujourdhui).formule, indisponibles: app.indisponibles }));
}

/** Le questionnaire de la semaine 13 s'affiche à l'accueil tant qu'il n'a pas de réponse. */
export function bilanAProposer(app: EtatApp, aujourdhui: DateISO): boolean {
  return semaineDuProgramme(app, aujourdhui) === 13 && app.zonesBilan.length === 0;
}

export function repondreBilan(app: EtatApp, zones: Zone[]): EtatApp {
  return { ...app, zonesBilan: [...new Set(zones)].slice(0, 2) };
}

/** Semaine légère acceptée : la semaine suivante est allégée. */
export function accepterSemaineLegere(app: EtatApp, aujourdhui: DateISO): EtatApp {
  const lundi = ajouterJours(lundiDe(aujourdhui), 7);
  return app.semainesLegeres.includes(lundi) ? app : { ...app, semainesLegeres: [...app.semainesLegeres, lundi] };
}

export function programmeFini(app: EtatApp, aujourdhui: DateISO): boolean {
  return semaineReelle(app, aujourdhui).statut === 'fin';
}

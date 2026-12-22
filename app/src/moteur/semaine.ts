import { type Zone, exercice } from './bibliotheque';
import type { Charge } from './charges';
import { type EtatApp, type ExoJournal, seancesFaites } from './etat';
import { semaineType } from './programme';
import { type DateISO, type SemaineReelle, ajouterJours, chronologie, lundiDe } from './rythme';
import { type ContexteSemaine, type Criteres, type Formule, type Seance, contexteSemaine } from './seances';

function datesDesSeances(app: EtatApp): DateISO[] {
  return app.journal.map((j) => j.date);
}

export function semaineReelle(app: EtatApp, aujourdhui: DateISO): SemaineReelle {
  const c = chronologie(app.depart, datesDesSeances(app), aujourdhui);
  const s = c[c.length - 1];
  if (!s) throw new Error('avant la date de départ');
  return s;
}

function tenu(app: EtatApp, exo: string, avant: DateISO | null, ok: (x: ExoJournal) => boolean): boolean {
  return app.journal.some(
    (j) =>
      (avant === null || j.date < avant) &&
      !j.allegee &&
      j.exos.some((x) => x.exo === exo && x.faites >= 3 && x.faites === x.prevues && ok(x)),
  );
}

function toutesLesSeries(x: ExoJournal, f: (s: { charge: Charge; cible: number }) => boolean): boolean {
  return x.series.length >= 3 && x.series.every(f);
}

/**
 * Critères : planche lestée et traction sans aide à tout moment ; rowing barre, développé couché barre et
 * roll-out décidés au début du bloc 3 (les exos restent fixes pendant tout un bloc).
 */
export function criteres(app: EtatApp, aujourdhui: DateISO): Criteres {
  const chrono = chronologie(app.depart, datesDesSeances(app), aujourdhui);
  const debutBloc3 = chrono.find((s) => s.semaineProgramme >= 22)?.lundi ?? null;
  const g = (c: Charge) => (c.type === 'halteres' ? c.g : 0);
  const tractions = app.etats['tractions-elastique'];
  return {
    plancheLestee: tenu(app, 'planche', null, (x) => toutesLesSeries(x, (s) => s.cible >= 45)),
    developpeCoucheBarre:
      debutBloc3 !== null &&
      ['developpe-incline-halteres', 'developpe-couche-halteres'].some((id) =>
        tenu(app, id, debutBloc3, (x) => toutesLesSeries(x, (s) => s.cible >= 10 && g(s.charge) >= 8000)),
      ),
    rowingBarre:
      debutBloc3 !== null &&
      tenu(app, 'rowing-haltere-un-bras', debutBloc3, (x) => toutesLesSeries(x, (s) => s.cible >= 12 && g(s.charge) >= 10000)),
    rollOut: app.plancheSansGene,
    tractionsSansAide:
      tractions !== undefined &&
      tractions.pasPlusFin &&
      tenu(app, 'tractions-elastique', null, (x) =>
        toutesLesSeries(
          x,
          (s) =>
            s.cible >= 8 &&
            s.charge.type === 'elastique' &&
            tractions.charge.type === 'elastique' &&
            s.charge.niveau === tractions.charge.niveau,
        ),
      ),
  };
}

const ZONES_PRIORITAIRES: Zone[] = ['fessiers', 'bras', 'dos', 'epaules', 'abdos'];

/**
 * Zones prioritaires qui ont eu moins de séries que prévu dans les séances faites de la semaine réelle
 * commençant `lundi`. Une séance sautée n'est jamais rattrapée ; jamais après une semaine légère ou de reprise.
 */
export function zonesARattraper(app: EtatApp, lundi: DateISO): Zone[] {
  const entrees = seancesFaites(app, lundi);
  if (entrees.length === 0 || entrees.some((j) => j.allegee)) return [];
  const manque = new Set<Zone>();
  for (const j of entrees) for (const x of j.exos) if (x.faites < x.prevues) manque.add(exercice(x.exo).zone);
  return ZONES_PRIORITAIRES.filter((z) => manque.has(z));
}

/** Formule choisie pour la semaine réelle commençant `lundi`. */
export function formuleDeLaSemaine(app: EtatApp, lundi: DateISO): Formule {
  let f: Formule = 4;
  for (const x of app.formules) if (x.lundi <= lundi) f = x.formule;
  return f;
}

/** Changement de formule (3 ↔ 4) : effectif le lundi suivant. Chaque exercice garde sa charge et ses répétitions. */
export function choisirFormule(app: EtatApp, formule: Formule, aujourdhui: DateISO): EtatApp {
  const lundi = ajouterJours(lundiDe(aujourdhui), 7);
  return { ...app, formules: [...app.formules.filter((x) => x.lundi < lundi), { lundi, formule }] };
}

export function contexteDeLaSemaine(app: EtatApp, aujourdhui: DateISO): ContexteSemaine {
  const chrono = chronologie(app.depart, datesDesSeances(app), aujourdhui);
  const s = chrono[chrono.length - 1] as SemaineReelle;
  const precedente = chrono[chrono.length - 2];
  const legere = app.semainesLegeres.includes(s.lundi);
  return {
    semaine: s.semaineProgramme,
    formule: formuleDeLaSemaine(app, s.lundi),
    criteres: criteres(app, aujourdhui),
    zonesBilan: s.semaineProgramme >= 14 ? app.zonesBilan : [],
    zonesRecap: precedente && precedente.statut === 'comptee' ? zonesARattraper(app, precedente.lundi) : [],
    allegee: s.reprise || legere,
    ...(s.reprise ? { raisonAllegee: 'reprise' as const } : legere ? { raisonAllegee: 'legere' as const } : {}),
    indisponibles: app.indisponibles,
  };
}

/** Les séances du programme de la semaine en cours (aucune après la fin du programme). */
export function seancesDeLaSemaine(app: EtatApp, aujourdhui: DateISO): Seance[] {
  if (semaineReelle(app, aujourdhui).statut === 'fin') return [];
  return semaineType(contexteDeLaSemaine(app, aujourdhui));
}

/** 3 séances de suite avec un ressenti « dur » : semaine légère proposée, sauf si elle est déjà acceptée depuis. */
export function semaineLegereAProposer(app: EtatApp): boolean {
  const derniers = app.journal.slice(-3);
  const derniere = derniers[derniers.length - 1];
  if (derniere && app.semainesLegeres.some((l) => l > lundiDe(derniere.date))) return false;
  return derniers.length === 3 && derniers.every((j) => j.ressenti === 'dur' && !j.allegee);
}

export function semaineDuProgramme(app: EtatApp, aujourdhui: DateISO): number {
  return semaineReelle(app, aujourdhui).semaineProgramme;
}

/** Les séances de référence de la semaine (celles de la semaine 25 une fois le programme fini). */
export function seancesDeReference(app: EtatApp, aujourdhui: DateISO): Seance[] {
  const l = seancesDeLaSemaine(app, aujourdhui);
  return l.length > 0
    ? l
    : semaineType(contexteSemaine(25, { formule: contexteDeLaSemaine(app, aujourdhui).formule, indisponibles: app.indisponibles }));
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

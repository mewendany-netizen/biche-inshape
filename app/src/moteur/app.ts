/**
 * Le moteur complet : relie le programme (quelles séances), la progression (quelles charges) et le rythme
 * libre (quelle semaine du programme). Tout est pur : chaque fonction rend un nouvel état de l'app.
 */
import { type Muscle, type Zone, exercice, regle } from './bibliotheque';
import { type Charge, chargeApproche, dropset, mesure, suivante } from './charges';
import { type Materiel, materielParDefaut } from './materiel';
import {
  type Avis,
  type Deroulement,
  type EtatExo,
  type Ressenti,
  appliquerMateriel,
  cloturer,
  demarrer,
  estTermine,
  nouvelEtat,
} from './progression';
import { type Bloc, type ContexteSemaine, type Criteres, type Formule, type IdSeance, type Item, type Seance, semaineType } from './programme';
import { JOURS_DE_SALLE_DEFAUT } from './calendrier';
import { type DateISO, type SemaineReelle, ajouterJours, chronologie, lundiDe } from './rythme';

export interface ExoJournal {
  exo: string;
  emplacement: string;
  /** Séries prévues (comptées) et séries faites. */
  prevues: number;
  faites: number;
  series: { charge: Charge; cible: number }[];
  avis: Avis;
}

export interface EntreeJournal {
  date: DateISO;
  semaine: number;
  seance: IdSeance;
  /** Séance en plus (demandée par Yléna). */
  enPlus: boolean;
  allegee: boolean;
  ressenti: Ressenti | null;
  exos: ExoJournal[];
  /** Durée réelle en minutes (écran « Séance passée »). Absente dans les données plus anciennes. */
  dureeMin?: number | null;
}

export interface EtatApp {
  /** Date de départ du programme. */
  depart: DateISO;
  /** Semaine d'essai commencée en cours de semaine : rien n'est prévu avant ce jour. Sinon, c'est la date de départ. */
  premierJour?: DateISO;
  materiel: Materiel;
  /**
   * « Séances dès la semaine 14 » : chaque choix prend effet le lundi suivant (la semaine en cours reste telle
   * quelle). Par défaut : 4 + bonus.
   */
  formules: { lundi: DateISO; formule: Formule }[];
  etats: Record<string, EtatExo>;
  indisponibles: string[];
  /** Questionnaire de la semaine 13. */
  zonesBilan: Zone[];
  /** Réponse : aucune gêne au bas-ventre pendant la planche (critère du roll-out). */
  plancheSansGene: boolean;
  /** Lundis des semaines légères acceptées. */
  semainesLegeres: DateISO[];
  /** Séances passées, figées comme un journal. */
  journal: EntreeJournal[];
  /** Jours de salle (0 = lundi … 6 = dimanche). */
  joursDeSalle: number[];
  /** Séances manquées : décalées (`date`) ou sautées (`date: null`), par semaine réelle. */
  decisions: { lundi: DateISO; seance: IdSeance; date: DateISO | null }[];
  /** Nombre de fois où « Remplacer » a été ouvert, par exercice (« Pas disponible » les 3 premières fois). */
  remplacerOuvert: Record<string, number>;
  /** Notes : poids corporel (grammes) et notes libres. */
  poids: { date: DateISO; g: number }[];
  notes: { id: number; date: DateISO; texte: string }[];
  /** Date de la dernière copie exportée (« Dernière copie : … »). */
  derniereCopie: DateISO | null;
}

export function nouvelleApp(depart: DateISO, materiel: Materiel = materielParDefaut()): EtatApp {
  return {
    depart,
    materiel,
    formules: [],
    etats: {},
    indisponibles: [],
    zonesBilan: [],
    plancheSansGene: false,
    semainesLegeres: [],
    journal: [],
    joursDeSalle: [...JOURS_DE_SALLE_DEFAUT],
    decisions: [],
    remplacerOuvert: {},
    poids: [],
    notes: [],
    derniereCopie: null,
  };
}

function datesDesSeances(app: EtatApp): DateISO[] {
  return app.journal.map((j) => j.date);
}

export function semaineReelle(app: EtatApp, aujourdhui: DateISO): SemaineReelle {
  const c = chronologie(app.depart, datesDesSeances(app), aujourdhui);
  const s = c[c.length - 1];
  if (!s) throw new Error('avant la date de départ');
  return s;
}

// ---------------------------------------------------------------------------------------------------------
// Critères (onglet Cycle 2, « Exos à critère »)

function tenu(app: EtatApp, exo: string, avant: DateISO | null, ok: (x: ExoJournal) => boolean): boolean {
  return app.journal.some((j) => (avant === null || j.date < avant) && !j.allegee && j.exos.some((x) => x.exo === exo && x.faites >= 3 && x.faites === x.prevues && ok(x)));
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
      ['developpe-incline-halteres', 'developpe-couche-halteres'].some((id) => tenu(app, id, debutBloc3, (x) => toutesLesSeries(x, (s) => s.cible >= 10 && g(s.charge) >= 8000))),
    rowingBarre: debutBloc3 !== null && tenu(app, 'rowing-haltere-un-bras', debutBloc3, (x) => toutesLesSeries(x, (s) => s.cible >= 12 && g(s.charge) >= 10000)),
    rollOut: app.plancheSansGene,
    tractionsSansAide:
      tractions !== undefined &&
      tractions.pasPlusFin &&
      tenu(app, 'tractions-elastique', null, (x) => toutesLesSeries(x, (s) => s.cible >= 8 && s.charge.type === 'elastique' && tractions.charge.type === 'elastique' && s.charge.niveau === tractions.charge.niveau)),
  };
}

// ---------------------------------------------------------------------------------------------------------
// Récap du dimanche (onglet principal, Mon corps, « Effet »)

const ZONES_PRIORITAIRES: Zone[] = ['fessiers', 'bras', 'dos', 'epaules', 'abdos'];

/**
 * Zones prioritaires qui ont eu moins de séries que prévu dans les séances faites de la semaine réelle
 * commençant `lundi`. Une séance sautée n'est jamais rattrapée ; jamais après une semaine légère ou de reprise.
 */
export function zonesARattraper(app: EtatApp, lundi: DateISO): Zone[] {
  const fin = ajouterJours(lundi, 6);
  const entrees = app.journal.filter((j) => j.date >= lundi && j.date <= fin);
  if (entrees.length === 0 || entrees.some((j) => j.allegee)) return [];
  const manque = new Set<Zone>();
  for (const j of entrees) for (const x of j.exos) if (x.faites < x.prevues) manque.add(exercice(x.exo).zone);
  return ZONES_PRIORITAIRES.filter((z) => manque.has(z));
}

// ---------------------------------------------------------------------------------------------------------
// Les séances de la semaine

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

// ---------------------------------------------------------------------------------------------------------
// Une séance

export interface ExoPrepare {
  item: Item;
  emplacement: string;
  /** Superset : les 2 exercices d'une paire ont le même numéro de paire. */
  paire: number | null;
  deroulement: Deroulement;
  /** Séries d'approche (6 répétitions chacune), avant les séries prévues. Vide en séance test. */
  approche: Charge[];
  /** Charge du dropset sur la dernière série (`null` : pas de dropset, ou sauté faute de charge plus légère). */
  dropset: Charge | null;
  /** Repos après la série (ou après la paire en superset), en secondes. */
  repos: number;
  sansAugmentation: boolean;
}

export interface SeancePreparee {
  seance: Seance;
  semaine: number;
  exos: ExoPrepare[];
}

function etatDe(app: EtatApp, exo: string, semaine: number): EtatExo {
  return app.etats[exo] ?? nouvelEtat(regle(exo, semaine), app.materiel);
}

/** État de l'exercice pour cet emplacement : une version lestée n'est jamais au poids du corps. */
function etatPourItem(app: EtatApp, item: Item, semaine: number): EtatExo {
  const e = etatDe(app, item.exo, semaine);
  if (item.leste && e.charge.type === 'corps' && e.charge.lest === null && e.phase.nom !== 'calibrage') {
    const r = regle(item.exo, semaine);
    const lest = suivante(e.charge, r.equipement, app.materiel);
    if (lest) return { ...e, charge: lest, cible: r.bas };
  }
  return e;
}

/** Dernière séance faite de l'exercice, ou `null`. */
function derniereFois(app: EtatApp, exo: string): DateISO | null {
  let d: DateISO | null = null;
  for (const j of app.journal) if (j.exos.some((x) => x.exo === exo && x.faites > 0) && (d === null || j.date > d)) d = j.date;
  return d;
}

/** Prépare un exercice de la séance (charges, approche, dropset, repos). */
export function preparerItem(app: EtatApp, item: Item, bloc: Bloc, paire: number | null, allegee: boolean, semaine: number, aujourdhui: DateISO): ExoPrepare {
  const r = regle(item.exo, semaine);
  const e = etatPourItem(app, item, semaine);
  const d = demarrer(r, e, app.materiel, { series: item.series, allegee });
  const travail = d.series[0]?.charge ?? e.charge;
  const approche = d.calibrage
    ? []
    : item.approche
        .map((p) => chargeApproche(travail, p, r.equipement, app.materiel))
        .filter((c, i, l) => i === 0 || mesure(c, app.materiel) > mesure(l[i - 1] as Charge, app.materiel));
  const derniere = d.series[d.series.length - 1]?.charge ?? e.charge;
  const der = derniereFois(app, item.exo);
  return {
    item,
    emplacement: bloc.emplacement,
    paire,
    deroulement: d,
    approche,
    dropset: item.dropset && !d.calibrage ? dropset(derniere, r.equipement, app.materiel) : null,
    repos: bloc.type === 'superset' ? 90 : exercice(item.exo).repos,
    sansAugmentation: der !== null && der <= ajouterJours(aujourdhui, -21),
  };
}

export function preparer(app: EtatApp, seance: Seance, semaine: number, aujourdhui: DateISO): SeancePreparee {
  const exos: ExoPrepare[] = [];
  let paires = 0;
  for (const b of seance.blocs) {
    const paire = b.type === 'superset' ? ++paires : null;
    for (const item of b.items) exos.push(preparerItem(app, item, b, paire, seance.allegee, semaine, aujourdhui));
  }
  return { seance, semaine, exos };
}

export interface FinDeSeance {
  /** Déroulés après « Série terminée » (dans l'ordre de `preparee.exos`). */
  deroulements: Deroulement[];
  ressenti: Ressenti | null;
  /** Avis par exercice (même ordre), `null` si passé. */
  avis: Avis[];
  enPlus?: boolean;
  dureeMin?: number | null;
}

/** Enregistre la séance : journal (figé) et progression de chaque exercice. */
export function terminer(app: EtatApp, p: SeancePreparee, fin: FinDeSeance, aujourdhui: DateISO): EtatApp {
  const cycle: 1 | 2 = p.semaine <= 13 ? 1 : 2;
  const etats = { ...app.etats };
  const exos: ExoJournal[] = [];
  p.exos.forEach((x, k) => {
    const d = fin.deroulements[k] ?? x.deroulement;
    const avis = fin.avis[k] ?? null;
    const r = regle(x.item.exo, p.semaine);
    const avant = etatPourItem({ ...app, etats }, x.item, p.semaine);
    const faitesTotal = d.reponses.length;
    const echauffement = d.calibrage && d.series[0]?.echauffement ? 1 : 0;
    exos.push({
      exo: x.item.exo,
      emplacement: x.emplacement,
      prevues: x.item.series,
      faites: Math.max(0, faitesTotal - echauffement),
      series: d.series.slice(echauffement, faitesTotal).map((s) => ({ charge: s.charge, cible: s.cible })),
      avis,
    });
    if (faitesTotal === 0) return; // exercice passé : il garde sa charge et reprendra là où il en était
    if (estTermine(d)) {
      const apres = cloturer(r, avant, app.materiel, d, { ressenti: fin.ressenti, avis, semaine: p.semaine, cycle, sansAugmentation: x.sansAugmentation });
      // Rien n'a changé (séance allégée, retour sans augmentation) : l'état enregistré reste tel quel.
      if (apres !== avant) etats[x.item.exo] = apres;
    }
  });
  const entree: EntreeJournal = { date: aujourdhui, semaine: p.semaine, seance: p.seance.id, enPlus: fin.enPlus ?? false, allegee: p.seance.allegee, ressenti: fin.ressenti, exos, dureeMin: fin.dureeMin ?? null };
  return { ...app, etats, journal: [...app.journal, entree] };
}

/** Changement de « Mes haltères », « Mon plus petit disque » ou « Mon matériel » : toutes les charges suivent. */
export function changerMateriel(app: EtatApp, m: Materiel, semaine: number): EtatApp {
  const etats: Record<string, EtatExo> = {};
  for (const [id, e] of Object.entries(app.etats)) etats[id] = appliquerMateriel(regle(id, semaine), e, m);
  return { ...app, materiel: m, etats };
}

/** 3 séances de suite avec un ressenti « dur » : semaine légère proposée, sauf si elle est déjà acceptée depuis. */
export function semaineLegereAProposer(app: EtatApp): boolean {
  const derniers = app.journal.slice(-3);
  const derniere = derniers[derniers.length - 1];
  if (derniere && app.semainesLegeres.some((l) => l > lundiDe(derniere.date))) return false;
  return derniers.length === 3 && derniers.every((j) => j.ressenti === 'dur' && !j.allegee);
}

/**
 * Mon corps : séries faites par muscle sur une période (comptage du 03/12 : une série compte 1 pour chacun
 * des muscles principaux de l'exercice ; les muscles secondaires ne comptent pas).
 */
export function seriesParMuscle(app: EtatApp, du: DateISO, au: DateISO): Partial<Record<Muscle, number>> {
  const res: Partial<Record<Muscle, number>> = {};
  for (const j of app.journal) {
    if (j.date < du || j.date > au) continue;
    for (const x of j.exos) for (const m of exercice(x.exo).muscles) res[m] = (res[m] ?? 0) + x.faites;
  }
  return res;
}

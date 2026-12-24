/**
 * Progression d'un exercice, séance après séance.
 * Cahier des charges, onglet Semaine type : « Progression double », « Hausse de charge »,
 * « Plus petite charge et arrondis », « Séance test », « Garde-fous » ; onglet Cycle 2 : « Anti-stagnation » ;
 * onglet Zone dos : progression des tractions à l'élastique ; onglet Zone abdos : progression des gainages.
 *
 * Tout est pur : chaque fonction rend un nouvel état, sans rien modifier.
 */
import {
  type Charge,
  type Equipement,
  baisserPourcent,
  categoriePas,
  chargeDepart,
  egales,
  monter,
  normaliser,
  precedente,
  suivante,
} from './charges';
import type { Materiel } from './materiel';

/** Réponse à « Tu aurais pu en faire combien de plus ? ». */
export type Reponse = '5+' | '2-4' | '0-1';
/** Ressenti de la séance entière. */
export type Ressenti = 'facile' | 'bien' | 'dur';
/** Retour sur un exercice en fin de séance (facultatif au cycle 1, systématique au cycle 2). */
export type Avis = 'trop facile' | 'bien' | 'trop dur' | null;

/** Règles d'un exercice (données de la bibliothèque). */
export interface RegleExo {
  id: string;
  equipement: Equipement;
  /** Fourchette de répétitions (ou de secondes pour un gainage). */
  bas: number;
  haut: number;
  unite: 'reps' | 'secondes';
  /** Fourchette large : +2 répétitions par séance (bras, élévations latérales, oiseau). */
  incrementLarge: boolean;
  /** Cas 10-25 % : monter jusqu'à 5 répétitions au-dessus du haut au lieu de 3 (bras, élévations, oiseau, abductions). */
  depassementLarge: boolean;
  /** Jamais de répétitions au-dessus du haut de la fourchette : la charge monte directement. */
  sansDepassement?: boolean;
  /** Gros exercice de jambes et fessiers : +2 pas sur « 5 ou plus » en séance test. */
  grosExo: boolean;
}

export type Phase =
  /** Séance test à faire. `prochaine` : charge de reprise quand le calibrage continue (« 5 ou plus » à la fin). */
  | { nom: 'calibrage'; prochaine: Charge | null }
  /** Progression double ordinaire. */
  | { nom: 'normal' }
  /** Pas de 10 à 25 % : les répétitions montent au-dessus du haut de la fourchette avant le pas. */
  | { nom: 'depassement' }
  /** Pas de plus de 25 % : `series` séries passeront à la nouvelle charge à la prochaine séance. */
  | { nom: 'montee'; nouvelle: Charge; series: number }
  /** Réponse « 0 ou 1 » pendant une montée : 2 séances à l'ancienne charge, puis nouvel essai. */
  | { nom: 'retour'; nouvelle: Charge; seancesFaites: number };

export interface EtatExo {
  /** Charge de référence (l'ancienne charge pendant une montée série par série). */
  charge: Charge;
  /** Répétitions (ou secondes) visées pour les séries à la charge de référence. */
  cible: number;
  phase: Phase;
  /** Semaine du programme de la dernière hausse de charge (une seule par exercice et par semaine). */
  derniereHausse: number | null;
  /** Nombre de « trop dur » de suite sur cet exercice. */
  tropDurDeSuite: number;
  /** Séances de suite sans aucun progrès (ni répétition en plus, ni série passée à la nouvelle charge). */
  sansProgres: number;
  /** Nombre de plateaux déjà traités (au 2e, l'exercice change au bloc suivant). */
  plateaux: number;
  /** Tractions : « Je n'ai pas plus fin » (l'app ne repose plus la question). */
  pasPlusFin: boolean;
}

export interface SeriePlan {
  charge: Charge;
  /** Répétitions (ou secondes) visées. */
  cible: number;
  /** Série d'échauffement de la séance test (série 1 à la charge la plus légère, non comptée dans le volume). */
  echauffement: boolean;
  /** Une question « combien de plus ? » suit cette série. */
  question: boolean;
}

export interface ContexteExo {
  /** Nombre de séries prévues (comptées) pour cet exercice aujourd'hui. */
  series: number;
  /** Séance allégée (semaine 13 ou semaine légère) : charges −10 %, mêmes répétitions. */
  allegee: boolean;
}

/** Le déroulé d'un exercice pendant une séance. */
export interface Deroulement {
  contexte: ContexteExo;
  calibrage: boolean;
  /** Séries connues à ce stade (en séance test, la suivante est calculée après chaque réponse). */
  series: SeriePlan[];
  /** Nombre total de séries de l'exercice aujourd'hui (échauffement compris). */
  total: number;
  /** Réponses données, série par série (`null` si pas de question). */
  reponses: (Reponse | null)[];
}

export interface Retour {
  ressenti: Ressenti | null;
  avis: Avis;
  /** Semaine du programme (et non date réelle). */
  semaine: number;
  cycle: 1 | 2;
  /**
   * Première séance de l'exercice après 3 semaines ou plus d'absence (ou retour après un changement de
   * formule) : séance faite sans augmentation.
   */
  sansAugmentation?: boolean;
}

export const REPS_MINIMUM = 6;

function increment(r: RegleExo): number {
  if (r.unite === 'secondes') return 5;
  return r.incrementLarge ? 2 : 1;
}

export function plafondDepassement(r: RegleExo): number {
  if (r.sansDepassement) return r.haut;
  return r.haut + (r.depassementLarge ? 5 : 3);
}

/** Les gainages et les tractions à l'élastique n'ont pas de séance test à questions. */
function aUneSeanceTest(r: RegleExo): boolean {
  if (r.unite === 'secondes') return false;
  if (r.equipement.type === 'elastique') return false;
  if (r.equipement.type === 'corps' && r.equipement.lestInitial === null) return false;
  return true;
}

/** État d'un exercice qui apparaît pour la première fois. */
export function nouvelEtat(r: RegleExo, m: Materiel): EtatExo {
  return {
    charge: chargeDepart(r.equipement, m),
    cible: r.bas,
    phase: aUneSeanceTest(r) ? { nom: 'calibrage', prochaine: null } : { nom: 'normal' },
    derniereHausse: null,
    tropDurDeSuite: 0,
    sansProgres: 0,
    plateaux: 0,
    pasPlusFin: false,
  };
}

/** Charge allégée de 10 % (garde-fou des petites charges), ou répétitions −2 si la baisse est impossible. */
export function allegee(c: Charge, cible: number, r: RegleExo, m: Materiel): { charge: Charge; cible: number } {
  const b = baisserPourcent(c, 10, r.equipement, m, true);
  if (b !== null) return { charge: b, cible };
  return { charge: c, cible: moinsDeux(cible, r) };
}

/** Répétitions −2, jamais sous 6 (et jamais au-dessus de la cible actuelle). */
function moinsDeux(cible: number, r: RegleExo): number {
  if (r.unite === 'secondes') return cible;
  return Math.min(cible, Math.max(REPS_MINIMUM, cible - 2));
}

function serie(charge: Charge, cible: number, question = false, echauffement = false): SeriePlan {
  return { charge, cible, question, echauffement };
}

/** Prépare l'exercice pour la séance du jour. */
export function demarrer(r: RegleExo, e: EtatExo, m: Materiel, ctx: ContexteExo): Deroulement {
  const n = Math.max(1, ctx.series);
  const ph = e.phase;
  if (ph.nom === 'calibrage') {
    if (ph.prochaine === null) {
      // Séance test : série 1 à la charge de départ (non comptée), puis les séries prévues, une question après chacune.
      return { contexte: ctx, calibrage: true, series: [serie(e.charge, r.bas, true, true)], total: n + 1, reponses: [] };
    }
    return { contexte: ctx, calibrage: true, series: [serie(ph.prochaine, e.cible, true)], total: n, reponses: [] };
  }
  let series: SeriePlan[];
  if (ctx.allegee) {
    const base = ph.nom === 'normal' || ph.nom === 'depassement' ? e.cible : r.haut;
    const a = allegee(e.charge, base, r, m);
    series = Array.from({ length: n }, () => serie(a.charge, a.cible));
  } else if (ph.nom === 'montee') {
    const k = Math.min(ph.series, n);
    series = Array.from({ length: n }, (_, i) => (i < k ? serie(ph.nouvelle, r.bas, i === k - 1) : serie(e.charge, r.haut)));
  } else if (ph.nom === 'retour') {
    const cible = r.sansDepassement ? r.haut : r.haut + (ph.seancesFaites === 0 ? 3 : 5);
    series = Array.from({ length: n }, () => serie(e.charge, cible));
  } else {
    series = Array.from({ length: n }, () => serie(e.charge, e.cible));
  }
  return { contexte: ctx, calibrage: false, series, total: series.length, reponses: [] };
}

export function serieCourante(d: Deroulement): SeriePlan | null {
  return d.series[d.reponses.length] ?? null;
}

export function estTermine(d: Deroulement): boolean {
  return d.reponses.length >= d.total;
}

/**
 * Valide la série en cours (« Série terminée »), avec la réponse si une question la suit.
 * En séance test, calcule la série suivante : « 5 ou plus » → +2 pas (gros exercices) ou +1 pas ;
 * « 2 à 4 » → même charge ; « 0 à 1 » → −1 pas (à la plus petite charge : répétitions −2, jamais sous 6).
 */
export function valider(d: Deroulement, r: RegleExo, m: Materiel, reponse: Reponse | null = null): Deroulement {
  const s = serieCourante(d);
  if (s === null) throw new Error('exercice déjà terminé');
  if (s.question && reponse === null) throw new Error('cette série attend une réponse');
  const reponses = [...d.reponses, s.question ? reponse : null];
  if (!d.calibrage || reponses.length >= d.total) return { ...d, reponses };
  let charge = s.charge;
  let cible = s.echauffement ? r.bas : s.cible;
  if (reponse === '5+') charge = monter(s.charge, r.grosExo ? 2 : 1, r.equipement, m);
  else if (reponse === '0-1') {
    const p = precedente(s.charge, r.equipement, m);
    if (p !== null) charge = p;
    else cible = moinsDeux(cible, r);
  }
  return { ...d, reponses, series: [...d.series, serie(charge, cible, true)] };
}

/** Séries passées avec « Passer » : prévues, mais ni faites ni à faire. */
export function seriesSautees(d: Deroulement): number {
  return Math.max(0, d.contexte.series - d.total);
}

/** « Passer » : la série en cours est retirée, elle ne compte pas comme faite. Hors séance test (jamais pour un exercice en secondes). */
export function sauterSerie(d: Deroulement): Deroulement {
  const i = d.reponses.length;
  if (d.calibrage || i >= d.total) return d;
  return { ...d, series: d.series.filter((_, j) => j !== i), total: d.total - 1 };
}

/**
 * `progres` : `true` = progrès, `false` = aucun progrès, `null` = progrès impossible à cause d'une règle
 * (hausse déjà faite cette semaine, pas de charge plus lourde) : ce n'est pas une stagnation.
 */
type Issue = { etat: EtatExo; progres: boolean | null };

function avecProgres(e: EtatExo, progres: boolean | null): EtatExo {
  if (progres === null) return e;
  return { ...e, sansProgres: progres ? 0 : e.sansProgres + 1 };
}

/** Une hausse de charge depuis le haut de la fourchette (ou depuis le plafond de dépassement). */
function hausse(r: RegleExo, e: EtatExo, m: Materiel, semaine: number, depuisDepassement: boolean): Issue {
  const bloque: Issue = { etat: e, progres: null };
  if (r.equipement.type === 'elastique' && e.pasPlusFin) return bloque;
  const n = suivante(e.charge, r.equipement, m);
  if (n === null) return bloque; // pas de charge plus lourde dans le matériel : on reste au haut
  const dejaCetteSemaine = e.derniereHausse === semaine; // une seule hausse par exercice et par semaine
  const appliquer = (): Issue =>
    dejaCetteSemaine
      ? bloque
      : { etat: { ...e, charge: n, cible: r.bas, phase: { nom: 'normal' }, derniereHausse: semaine }, progres: true };
  // Tractions (élastique plus fin, retour à 6) et gainages (lest suivant) : pas direct.
  if (r.equipement.type === 'elastique' || r.unite === 'secondes') return appliquer();
  const cat = categoriePas(e.charge, n, m);
  if (cat === 'gros') {
    if (dejaCetteSemaine) return bloque;
    return { etat: { ...e, cible: r.haut, phase: { nom: 'montee', nouvelle: n, series: 1 }, derniereHausse: semaine }, progres: true };
  }
  if (cat === 'moyen' && !depuisDepassement && !r.sansDepassement) {
    // Pas encore une hausse : les répétitions montent d'abord au-dessus du haut de la fourchette.
    return { etat: { ...e, cible: Math.min(plafondDepassement(r), e.cible + increment(r)), phase: { nom: 'depassement' } }, progres: true };
  }
  return appliquer();
}

/** Après une séance test : la charge de la dernière série devient la référence. */
function apresSeanceTest(r: RegleExo, e: EtatExo, m: Materiel, d: Deroulement): EtatExo {
  const derniere = d.series[d.series.length - 1] as SeriePlan;
  const rep = d.reponses[d.reponses.length - 1] ?? null;
  const base: EtatExo = { ...e, charge: derniere.charge, cible: Math.min(r.bas, derniere.cible), tropDurDeSuite: 0, sansProgres: 0 };
  if (rep === '5+') {
    const plus = monter(derniere.charge, r.grosExo ? 2 : 1, r.equipement, m);
    if (!egales(plus, derniere.charge)) return { ...base, phase: { nom: 'calibrage', prochaine: plus } };
  }
  return { ...base, phase: { nom: 'normal' } };
}

/** « Trop dur » deux fois de suite : charge baissée d'un pas. */
function baisserDUnPas(r: RegleExo, etat: EtatExo, m: Materiel): EtatExo {
  // Pendant une montée série par série, la charge la plus lourde est la nouvelle : un pas plus bas, c'est l'ancienne.
  // La montée s'arrête, toutes les séries reviennent à l'ancienne charge (jamais 2 pas sous la nouvelle).
  if (etat.phase.nom === 'montee' || etat.phase.nom === 'retour') {
    return { ...etat, cible: Math.min(etat.cible, r.haut), phase: { nom: 'normal' }, tropDurDeSuite: 0, sansProgres: 0 };
  }
  const p = precedente(etat.charge, r.equipement, m);
  return {
    ...etat,
    charge: p ?? etat.charge,
    cible: p !== null ? Math.min(etat.cible, r.haut) : moinsDeux(Math.min(etat.cible, r.haut), r),
    phase: { nom: 'normal' },
    tropDurDeSuite: 0,
    sansProgres: 0,
  };
}

/** Progression double : les répétitions montent jusqu'à `plafond`, puis la charge. */
function monterRepsPuisCharge(r: RegleExo, etat: EtatExo, m: Materiel, semaine: number, plafond: number, depassement: boolean): Issue {
  if (etat.cible < plafond) return { etat: { ...etat, cible: Math.min(plafond, etat.cible + increment(r)) }, progres: true };
  return hausse(r, etat, m, semaine, depassement);
}

/** Montée série par série : la réponse à « combien de plus ? » décide de la suite. */
function suiteDeLaMontee(r: RegleExo, etat: EtatExo, ph: Phase & { nom: 'montee' }, d: Deroulement): Issue {
  const iQuestion = d.series.findIndex((s) => s.question);
  const rep = iQuestion >= 0 ? (d.reponses[iQuestion] ?? null) : null;
  if (rep === null) return { etat, progres: false };
  if (rep === '0-1') return { etat: { ...etat, phase: { nom: 'retour', nouvelle: ph.nouvelle, seancesFaites: 0 } }, progres: false };
  const k = Math.min(ph.series, d.series.length);
  if (k + 1 >= d.series.length) return { etat: { ...etat, charge: ph.nouvelle, cible: r.bas, phase: { nom: 'normal' } }, progres: true };
  return { etat: { ...etat, phase: { nom: 'montee', nouvelle: ph.nouvelle, series: k + 1 } }, progres: true };
}

/** Retour à l'ancienne charge pendant 2 séances, puis nouvel essai. */
function suiteDuRetour(etat: EtatExo, ph: Phase & { nom: 'retour' }, dur: boolean): Issue {
  const faites = ph.seancesFaites + 1;
  // Jamais de hausse après « dur » ou « trop dur » : le nouvel essai attend une séance de plus (au haut + 5).
  if (faites >= 2 && dur) return { etat: { ...etat, phase: { nom: 'retour', nouvelle: ph.nouvelle, seancesFaites: 1 } }, progres: false };
  const phase: Phase =
    faites >= 2 ? { nom: 'montee', nouvelle: ph.nouvelle, series: 1 } : { nom: 'retour', nouvelle: ph.nouvelle, seancesFaites: faites };
  return { etat: { ...etat, phase }, progres: true };
}

/** Ce que la séance change selon la phase de l'exercice. */
function progresser(r: RegleExo, etat: EtatExo, m: Materiel, d: Deroulement, ret: Retour): Issue {
  const dur = ret.ressenti === 'dur' || ret.avis === 'trop dur';
  const peutProgresser = !dur && (ret.cycle === 1 || ret.avis === 'bien' || ret.avis === 'trop facile');
  const pareil: Issue = { etat, progres: false };
  switch (etat.phase.nom) {
    case 'normal':
      return peutProgresser ? monterRepsPuisCharge(r, etat, m, ret.semaine, r.haut, false) : pareil;
    case 'depassement':
      return peutProgresser ? monterRepsPuisCharge(r, etat, m, ret.semaine, plafondDepassement(r), true) : pareil;
    case 'montee':
      return dur ? pareil : suiteDeLaMontee(r, etat, etat.phase, d); // dur : même nombre de séries à la nouvelle charge
    case 'retour':
      return suiteDuRetour(etat, etat.phase, dur);
    case 'calibrage':
      return pareil;
  }
}

/**
 * Fin de l'exercice : met à jour l'état selon ce qui a été fait et le retour d'Yléna.
 * Un exercice pas terminé (séries passées) ne change rien. Une séance allégée ne fait pas progresser.
 */
export function cloturer(r: RegleExo, e: EtatExo, m: Materiel, d: Deroulement, ret: Retour): EtatExo {
  if (!estTermine(d) || seriesSautees(d) > 0) return e;
  if (d.calibrage) return apresSeanceTest(r, e, m, d);
  if (d.contexte.allegee || ret.sansAugmentation) return e;

  const tropDurDeSuite = ret.avis === 'trop dur' ? e.tropDurDeSuite + 1 : ret.avis !== null ? 0 : e.tropDurDeSuite;
  const avant: EtatExo = { ...e, tropDurDeSuite };
  if (tropDurDeSuite >= 2) return baisserDUnPas(r, avant, m);

  const suite = progresser(r, avant, m, d, ret);
  let etat = avecProgres(suite.etat, suite.progres);

  // Plateau (cycle 2, anti-stagnation) : 3 séances de suite sans aucun progrès → −10 %, puis on remonte.
  if (ret.cycle === 2 && etat.sansProgres >= 3) {
    const cible = Math.min(etat.cible, r.haut);
    const a = allegee(etat.charge, cible, r, m);
    etat = { ...etat, charge: a.charge, cible: a.cible, phase: { nom: 'normal' }, sansProgres: 0, plateaux: etat.plateaux + 1 };
  }
  return etat;
}

/** Correction libre depuis la fiche de l'exercice. La charge est ramenée à du matériel réel. */
export function corrigerCharge(r: RegleExo, e: EtatExo, m: Materiel, c: Charge): EtatExo {
  const n = normaliser(c, r.equipement, m);
  if (n.recalibrer) return e; // charge d'un autre type de matériel : refusée
  return { ...e, charge: n.charge, cible: Math.min(e.cible, r.haut), phase: { nom: 'normal' }, tropDurDeSuite: 0, sansProgres: 0 };
}

/**
 * Après un changement de « Mes haltères », « Mon plus petit disque » ou « Mon matériel » :
 * les charges qui n'existent plus sont arrondies juste en dessous ; un changement de type de machine
 * (crans ↔ disques) relance la séance test.
 */
export function appliquerMateriel(r: RegleExo, e: EtatExo, m: Materiel): EtatExo {
  const n = normaliser(e.charge, r.equipement, m);
  if (n.recalibrer) return { ...nouvelEtat(r, m), derniereHausse: e.derniereHausse };
  let etat: EtatExo = { ...e, charge: n.charge };
  const ph = e.phase;
  if (ph.nom === 'montee' || ph.nom === 'retour') {
    // Le pas visé est recalculé avec le nouveau matériel : toujours un seul pas au-dessus de la référence.
    const nv = suivante(n.charge, r.equipement, m);
    if (nv === null || categoriePas(n.charge, nv, m) !== 'gros')
      etat = { ...etat, phase: { nom: 'normal' }, cible: Math.min(etat.cible, r.haut) };
    else etat = { ...etat, phase: { ...ph, nouvelle: nv } };
  }
  if (ph.nom === 'calibrage' && ph.prochaine !== null) {
    etat = { ...etat, phase: { nom: 'calibrage', prochaine: normaliser(ph.prochaine, r.equipement, m).charge } };
  }
  return etat;
}

/**
 * Tractions : « Je n'ai pas plus fin », touché sur l'écran qui propose l'élastique plus fin.
 * L'app revient à l'élastique d'avant, au haut de la fourchette, et ne repose plus la question
 * (réglage modifiable dans la fiche de l'exercice : `actif = false`).
 */
export function pasPlusFin(r: RegleExo, e: EtatExo, actif: boolean): EtatExo {
  if (!actif) return { ...e, pasPlusFin: false };
  const c = e.charge;
  const avant = c.type === 'elastique' && c.niveau > 0 ? { type: 'elastique' as const, niveau: c.niveau - 1 } : c;
  return { ...e, pasPlusFin: true, charge: avant, cible: r.haut, phase: { nom: 'normal' } };
}

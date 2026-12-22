/**
 * L'app suit le rythme d'Yléna (onglet principal, décision du 07/12) : le programme avance en semaines faites.
 * - Une semaine (lundi → dimanche) avec au moins 1 séance compte ; le lundi suivant, semaine suivante du programme.
 * - Une semaine sans séance ne compte pas : la même semaine du programme est reprise.
 * - Après 4 semaines vides ou plus : semaine de reprise allégée, qui ne compte pas.
 * - La biche passe au palier suivant le dimanche de chaque semaine qui a compté ; palier = semaine du programme.
 * - Citation du jour : 7 phrases par semaine du programme ; une semaine refaite réaffiche ses 7 phrases.
 *
 * Les dates sont des chaînes « AAAA-MM-JJ » (jour local d'Yléna), calculées sans fuseau horaire.
 */

export type DateISO = string;

const MS_JOUR = 86_400_000;

function versJours(d: DateISO): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) throw new Error(`date invalide : ${d}`);
  return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / MS_JOUR);
}

function depuisJours(n: number): DateISO {
  return new Date(n * MS_JOUR).toISOString().slice(0, 10);
}

export function ajouterJours(d: DateISO, n: number): DateISO {
  return depuisJours(versJours(d) + n);
}

/** 0 = lundi … 6 = dimanche. */
export function jourDeLaSemaine(d: DateISO): number {
  // Le 1970-01-01 était un jeudi (3).
  return (((versJours(d) + 3) % 7) + 7) % 7;
}

export function lundiDe(d: DateISO): DateISO {
  return ajouterJours(d, -jourDeLaSemaine(d));
}

/** Premier lancement : le programme démarre le lundi qui vient (ou aujourd'hui si on est lundi). */
export function departParDefaut(aujourdhui: DateISO): DateISO {
  const j = jourDeLaSemaine(aujourdhui);
  return j === 0 ? aujourdhui : ajouterJours(aujourdhui, 7 - j);
}

export const SEMAINES_DU_PROGRAMME = 25;

export type StatutSemaine =
  /** Au moins une séance : la semaine compte. */
  | 'comptee'
  /** Aucune séance : la même semaine du programme sera reprise. */
  | 'vide'
  /** Semaine de reprise allégée après 4 semaines vides ou plus : ne compte pas. */
  | 'reprise'
  /** Semaine en cours (pas encore finie). */
  | 'en-cours'
  /** Programme terminé (les 25 semaines ont compté). */
  | 'fin';

export interface SemaineReelle {
  lundi: DateISO;
  /** Semaine du programme proposée pendant cette semaine réelle (1 à 25). */
  semaineProgramme: number;
  statut: StatutSemaine;
  /** Semaine de reprise (allégée, ne compte pas) : connue dès le lundi. */
  reprise: boolean;
  /** Semaines vides juste avant celle-ci (pour la règle « 3 semaines ou plus sans séance »). */
  videsAvant: number;
  seances: number;
}

/**
 * Déroule les semaines réelles depuis la date de départ jusqu'à `aujourdhui` inclus.
 * `seancesFaites` : dates des séances faites (séances en plus comprises).
 */
export function chronologie(depart: DateISO, seancesFaites: DateISO[], aujourdhui: DateISO): SemaineReelle[] {
  const premier = lundiDe(depart);
  const dernier = lundiDe(aujourdhui);
  const parSemaine = new Map<DateISO, number>();
  for (const d of seancesFaites) {
    if (d < depart || d > aujourdhui) continue;
    const l = lundiDe(d);
    parSemaine.set(l, (parSemaine.get(l) ?? 0) + 1);
  }
  const res: SemaineReelle[] = [];
  let semaine = 1;
  let vides = 0;
  for (let l = premier; l <= dernier; l = ajouterJours(l, 7)) {
    const n = parSemaine.get(l) ?? 0;
    const enCours = l === dernier;
    if (semaine > SEMAINES_DU_PROGRAMME) {
      res.push({ lundi: l, semaineProgramme: SEMAINES_DU_PROGRAMME, statut: 'fin', reprise: false, videsAvant: vides, seances: n });
      continue;
    }
    const reprise = vides >= 4;
    let statut: StatutSemaine;
    if (enCours) statut = 'en-cours';
    else if (n === 0) statut = 'vide';
    else statut = reprise ? 'reprise' : 'comptee';
    res.push({ lundi: l, semaineProgramme: semaine, statut, reprise, videsAvant: vides, seances: n });
    if (enCours) break;
    if (n === 0) vides += 1;
    else {
      vides = 0;
      if (!reprise) semaine += 1;
    }
  }
  return res;
}

/** La semaine réelle qui contient `aujourdhui`. */
export function semaineEnCours(depart: DateISO, seancesFaites: DateISO[], aujourdhui: DateISO): SemaineReelle {
  const c = chronologie(depart, seancesFaites, aujourdhui);
  const s = c[c.length - 1];
  if (!s) throw new Error('date du jour avant la date de départ');
  return s;
}

/**
 * Palier de la biche (1 à 25) le jour `d` : égal à la semaine du programme ; le dimanche d'une semaine qui a
 * compté (au moins une séance, hors reprise), elle passe déjà au palier suivant.
 */
export function palierBiche(depart: DateISO, seancesFaites: DateISO[], d: DateISO): number {
  const s = semaineEnCours(depart, seancesFaites, d);
  if (s.statut === 'fin') return SEMAINES_DU_PROGRAMME;
  const lundi = s.lundi;
  const faitesCetteSemaine = seancesFaites.some((x) => x >= lundi && x <= d && x >= depart);
  const grandit = jourDeLaSemaine(d) === 6 && faitesCetteSemaine && !s.reprise;
  return Math.min(SEMAINES_DU_PROGRAMME, s.semaineProgramme + (grandit ? 1 : 0));
}

/** Numéro de la citation du jour (1 à 175) : 7 par semaine du programme, lundi = 1re. */
export function numeroCitation(semaineProgramme: number, d: DateISO): number {
  return (Math.min(SEMAINES_DU_PROGRAMME, semaineProgramme) - 1) * 7 + jourDeLaSemaine(d) + 1;
}

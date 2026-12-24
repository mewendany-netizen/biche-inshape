/** Placement des séances dans la semaine : jours de salle, règles de repos, séance décalée. */
import { exercice } from './bibliotheque';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe } from './rythme';
import type { IdSeance, Jour, Seance } from './seances';

/** 0 = lundi … 6 = dimanche. */
export const NUMERO_JOUR: Record<Jour, number> = { lundi: 0, mardi: 1, mercredi: 2, jeudi: 3, vendredi: 4, samedi: 5, dimanche: 6 };
export const JOURS: readonly Jour[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

/** Jours de salle par défaut : lundi, mardi, mercredi, vendredi, samedi. */
export const JOURS_DE_SALLE_DEFAUT: readonly number[] = [0, 1, 2, 4, 5];

export interface SeanceAPlacer {
  id: IdSeance;
  /** Jour proposé par le programme (0 à 6). */
  jour: number;
  fessiers: boolean;
  bras: boolean;
  facultative: boolean;
}

export const estFessiers = (id: IdSeance) => id === 'fessiers-a' || id === 'fessiers-b';

/**
 * Cet exercice compte-t-il dans la règle des 48 h entre deux séances de bras ? Pas les bras en fin de séance Fessiers
 * (décision de Mewen, 24/12), sauf ceux ajoutés par un focus du jour.
 */
export function brasQuiCompte(seance: IdSeance, exo: string, emplacement: string): boolean {
  return exercice(exo).zone === 'bras' && (!estFessiers(seance) || emplacement.startsWith('focus-'));
}

export function versAPlacer(seances: Seance[]): SeanceAPlacer[] {
  return seances.map((x) => {
    return {
      id: x.id,
      jour: NUMERO_JOUR[x.jour],
      fessiers: estFessiers(x.id),
      bras: x.blocs.some((b) => b.items.some((i) => brasQuiCompte(x.id, i.exo, b.emplacement))),
      facultative: x.facultative,
    };
  });
}

/** Une séance et son jour : 0 = lundi … 6 = dimanche ; négatif = semaine d'avant (-1 = dimanche). */
export interface Pose {
  s: SeanceAPlacer;
  jour: number;
}

function compatibles(x: Pose, y: Pose): boolean {
  const ecart = Math.abs(x.jour - y.jour);
  if (x.s.fessiers && y.s.fessiers && ecart <= 1) return false;
  if (x.s.bras && y.s.bras && ecart < 2) return false;
  return !(ecart === 0 && ((x.s.id === 'tirage' && y.s.id === 'poussee') || (x.s.id === 'poussee' && y.s.id === 'tirage')));
}

/**
 * Les règles du calendrier sont-elles respectées entre ces séances, et avec celles déjà faites ? Les séances faites ne
 * sont pas jugées entre elles : Yléna est libre, et ça ne doit pas empêcher de placer la suite.
 */
export function respecteLesRegles(poses: Pose[], faites: Pose[] = []): boolean {
  return poses.every((x, k) => poses.slice(k + 1).every((y) => compatibles(x, y)) && faites.every((y) => compatibles(x, y)));
}

/**
 * Propose un jour pour chaque séance pas encore faite de la semaine.
 * `faites` : séances déjà faites cette semaine (elles restent à leur date) ; `aujourdhui` : rien n'est placé avant.
 * `voisines` : autres séances déjà faites (semaine d'avant, séance en plus), qui comptent dans les règles.
 * Une séance par jour au plus. Renvoie `null` pour une séance qui ne trouve aucun jour (elle reste faisable
 * n'importe quel jour, l'app ne bloque jamais).
 */
export function placerSemaine(
  seances: SeanceAPlacer[],
  joursDeSalle: readonly number[],
  lundi: DateISO,
  faites: { id: IdSeance; date: DateISO }[],
  aujourdhui: DateISO,
  voisines: Pose[] = [],
): Map<IdSeance, DateISO | null> {
  const debut = aujourdhui > lundi ? jourDeLaSemaine(aujourdhui) : 0;
  const fixes: Pose[] = [...voisines];
  const prises = new Set<number>();
  for (const f of faites) {
    if (lundiDe(f.date) !== lundi) continue;
    const s = seances.find((x) => x.id === f.id);
    const j = jourDeLaSemaine(f.date);
    if (s) fixes.push({ s, jour: j });
    prises.add(j);
  }
  const restantes = seances.filter((s) => !faites.some((f) => f.id === s.id && lundiDe(f.date) === lundi));
  const jours = [...new Set(joursDeSalle)].filter((j) => j >= debut && j <= 6 && !prises.has(j)).sort((a, b) => a - b);

  // Recherche exhaustive (5 séances et 7 jours au plus) : le plus de séances placées (obligatoires d'abord),
  // puis l'ordre du programme gardé, puis les jours proposés par le programme.
  let meilleur: { poses: (number | null)[]; score: number[] } | null = null;
  const choix: (number | null)[] = [];
  const comparer = (a: number[], b: number[]) => {
    for (let k = 0; k < a.length; k++) if ((a[k] as number) !== (b[k] as number)) return (a[k] as number) - (b[k] as number);
    return 0;
  };
  const evaluer = () => {
    const poses: Pose[] = [];
    restantes.forEach((s, k) => {
      const j = choix[k];
      if (j !== null && j !== undefined) poses.push({ s, jour: j });
    });
    if (!respecteLesRegles(poses, fixes)) return;
    const obligatoires = restantes.filter((s, k) => !s.facultative && choix[k] !== null).length;
    const toutes = restantes.filter((_, k) => choix[k] !== null).length;
    let desordre = 0;
    const places = restantes.map((s, k) => ({ s, j: choix[k] })).filter((x) => x.j !== null) as { s: SeanceAPlacer; j: number }[];
    for (let a = 0; a < places.length; a++)
      for (let b = a + 1; b < places.length; b++) if ((places[a] as { j: number }).j > (places[b] as { j: number }).j) desordre++;
    const ecart = places.reduce((n, x) => n + Math.abs(x.j - x.s.jour), 0);
    const score = [-obligatoires, -toutes, desordre, ecart];
    if (meilleur === null || comparer(score, meilleur.score) < 0) meilleur = { poses: [...choix], score };
  };
  const chercher = (k: number, utilises: Set<number>) => {
    if (k === restantes.length) {
      evaluer();
      return;
    }
    for (const j of jours) {
      if (utilises.has(j)) continue;
      choix[k] = j;
      utilises.add(j);
      chercher(k + 1, utilises);
      utilises.delete(j);
    }
    choix[k] = null;
    chercher(k + 1, utilises);
  };
  chercher(0, new Set());

  const res = new Map<IdSeance, DateISO | null>();
  const m = meilleur as { poses: (number | null)[] } | null;
  restantes.forEach((s, k) => {
    const j = m?.poses[k] ?? null;
    res.set(s.id, j === null ? null : ajouterJours(lundi, j));
  });
  return res;
}

/** Une séance lancée un jour déconseillé : la ligne discrète à afficher (la séance démarre quand même). */
export function avertissement(seance: SeanceAPlacer, jour: number, autres: { s: SeanceAPlacer; jour: number }[]): string | null {
  for (const o of autres) {
    const ecart = Math.abs(o.jour - jour);
    if (seance.fessiers && o.s.fessiers && ecart <= 1) return 'Fessiers deux jours de suite : vas-y doucement.';
    if (seance.bras && o.s.bras && ecart < 2) return 'Bras déjà travaillés il y a moins de 48 h : vas-y doucement.';
  }
  return null;
}

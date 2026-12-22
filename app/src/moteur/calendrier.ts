/**
 * Placement des séances dans la semaine (onglet Semaine type, « Règles du calendrier ») :
 * 1. jamais deux séances fessiers deux jours de suite ;
 * 2. au moins 48 h entre deux séances qui travaillent directement les bras (finishers compris) ;
 * 3. jamais Tirage et Poussée le même jour.
 * Séance manquée : décalage proposé au prochain jour de salle libre de la même semaine (jusqu'au dimanche), en
 * respectant les règles ; sinon, la séance est sautée. Ces règles proposent, elles ne bloquent jamais.
 */
import { exercice } from './bibliotheque';
import type { IdSeance, Jour, Seance } from './programme';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe } from './rythme';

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

export function versAPlacer(seances: Seance[]): SeanceAPlacer[] {
  return seances.map((x) => {
    const items = x.blocs.flatMap((b) => b.items);
    return {
      id: x.id,
      jour: NUMERO_JOUR[x.jour],
      fessiers: x.id === 'fessiers-a' || x.id === 'fessiers-b',
      bras: items.some((i) => exercice(i.exo).zone === 'bras'),
      facultative: x.facultative,
    };
  });
}

interface Pose {
  s: SeanceAPlacer;
  jour: number;
}

/** Les règles du calendrier sont-elles respectées entre ces séances (jours de la même semaine) ? */
export function respecteLesRegles(poses: Pose[]): boolean {
  for (let a = 0; a < poses.length; a++) {
    for (let b = a + 1; b < poses.length; b++) {
      const x = poses[a] as Pose;
      const y = poses[b] as Pose;
      const ecart = Math.abs(x.jour - y.jour);
      if (x.s.fessiers && y.s.fessiers && ecart <= 1) return false;
      if (x.s.bras && y.s.bras && ecart < 2) return false;
      if (ecart === 0 && ((x.s.id === 'tirage' && y.s.id === 'poussee') || (x.s.id === 'poussee' && y.s.id === 'tirage'))) return false;
    }
  }
  return true;
}

/**
 * Propose un jour pour chaque séance pas encore faite de la semaine.
 * `faites` : séances déjà faites cette semaine (elles restent à leur date) ; `aujourdhui` : rien n'est placé avant.
 * Une séance par jour au plus. Renvoie `null` pour une séance qui ne trouve aucun jour (elle reste faisable
 * n'importe quel jour, l'app ne bloque jamais).
 */
export function placerSemaine(
  seances: SeanceAPlacer[],
  joursDeSalle: readonly number[],
  lundi: DateISO,
  faites: { id: IdSeance; date: DateISO }[],
  aujourdhui: DateISO,
): Map<IdSeance, DateISO | null> {
  const debut = aujourdhui > lundi ? jourDeLaSemaine(aujourdhui) : 0;
  const fixes: Pose[] = [];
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
    const poses: Pose[] = [...fixes];
    restantes.forEach((s, k) => {
      const j = choix[k];
      if (j !== null && j !== undefined) poses.push({ s, jour: j });
    });
    if (!respecteLesRegles(poses)) return;
    const obligatoires = restantes.filter((s, k) => !s.facultative && choix[k] !== null).length;
    const toutes = restantes.filter((_, k) => choix[k] !== null).length;
    let desordre = 0;
    const places = restantes.map((s, k) => ({ s, j: choix[k] })).filter((x) => x.j !== null) as { s: SeanceAPlacer; j: number }[];
    for (let a = 0; a < places.length; a++) for (let b = a + 1; b < places.length; b++) if ((places[a] as { j: number }).j > (places[b] as { j: number }).j) desordre++;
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

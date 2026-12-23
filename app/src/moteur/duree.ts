/** Durée estimée d'une séance, échauffement compris. */
import { reposDe } from './bibliotheque';
import type { EtatApp } from './etat';
import { type DateISO } from './rythme';
import type { Seance } from './seances';
import { formuleDeLaSemaine, semaineReelle } from './semaine';

function arrondi5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/**
 * Durée estimée, échauffement compris : les durées du cahier des charges, moins le repos gagné depuis la décision du 23/12
 * (1 min 30 au plus). Fessiers 45 min (S1-8), 1 h 05 (S9-13), 1 h au cycle 2 en 4 séances, 1 h 10 en 3 séances ; Haut du
 * corps 45 min (S1-2) puis 1 h 05 ; Tirage 1 h 05 ; Poussée 1 h ; Bonus 45 min. Séance allégée : environ 60 % (moitié des
 * séries). Séance en plus : 8 min d'échauffement, puis 1 min et le repos pour chaque série.
 */
export function dureeEstimee(s: Seance, semaine: number, formule: 3 | 4): number {
  let d: number;
  if (s.id === 'en-plus') {
    const items = s.blocs.flatMap((b) => b.items);
    d = 8 + items.reduce((n, i) => n + i.series * (1 + reposDe(i.exo) / 60), 0);
  } else if (s.id === 'fessiers-a' || s.id === 'fessiers-b') {
    d = semaine <= 8 ? 45 : semaine <= 13 ? 65 : formule === 4 ? 60 : 70;
  } else if (s.id === 'haut-du-corps') {
    d = semaine <= 2 ? 45 : 65;
  } else if (s.id === 'bonus') {
    d = 45;
  } else {
    d = s.id === 'poussee' ? 60 : 65;
  }
  if (s.allegee && s.id !== 'en-plus') d *= 0.6;
  return arrondi5(d);
}

/** Durée estimée de la séance pour la semaine en cours. */
export function dureeDe(app: EtatApp, s: Seance, aujourdhui: DateISO): number {
  const sr = semaineReelle(app, aujourdhui);
  return dureeEstimee(s, sr.semaineProgramme, formuleDeLaSemaine(app, sr.lundi));
}

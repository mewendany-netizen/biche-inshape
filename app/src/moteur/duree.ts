/** Durée estimée d'une séance, échauffement compris. */
import type { EtatApp } from './etat';
import { type DateISO } from './rythme';
import type { Seance } from './seances';
import { formuleDeLaSemaine, semaineReelle } from './semaine';

function arrondi5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/**
 * Durée estimée, échauffement compris (onglets Zone fessiers, Semaine type et Cycle 2) : Fessiers 45 min (S1-2),
 * 50 min (S3-8), 1 h 10 (S9-12), 1 h au cycle 2 en 4 séances, 1 h 15 en 3 séances ; Haut du corps 50 min (S1-2) puis
 * 1 h 10 ; Tirage et Poussée 1 h 10 ; Bonus 50 min. Séance allégée : environ 60 % (moitié des séries).
 * Séance en plus : 8 min d'échauffement et environ 2 min 30 par série.
 */
export function dureeEstimee(s: Seance, semaine: number, formule: 3 | 4): number {
  let d: number;
  if (s.id === 'en-plus') {
    const series = s.blocs.reduce((n, b) => n + b.items.reduce((k, i) => k + i.series, 0), 0);
    d = 8 + series * 2.5;
  } else if (s.id === 'fessiers-a' || s.id === 'fessiers-b') {
    d = semaine <= 2 ? 45 : semaine <= 8 ? 50 : semaine <= 13 ? 70 : formule === 4 ? 60 : 75;
  } else if (s.id === 'haut-du-corps') {
    d = semaine <= 2 ? 50 : semaine <= 13 ? 70 : 75;
  } else if (s.id === 'bonus') {
    d = 50;
  } else {
    d = 70;
  }
  if (s.allegee && s.id !== 'en-plus') d *= 0.6;
  return arrondi5(d);
}

/** Durée estimée de la séance pour la semaine en cours. */
export function dureeDe(app: EtatApp, s: Seance, aujourdhui: DateISO): number {
  const sr = semaineReelle(app, aujourdhui);
  return dureeEstimee(s, sr.semaineProgramme, formuleDeLaSemaine(app, sr.lundi));
}

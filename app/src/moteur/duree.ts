/** Durée estimée d'une séance, échauffement compris. */
import { exercice, reposDe } from './bibliotheque';
import type { EtatApp } from './etat';
import { type DateISO } from './rythme';
import type { Bloc, Seance } from './seances';
import { formuleDeLaSemaine, semaineReelle } from './semaine';

function arrondi5(n: number): number {
  return Math.max(5, Math.round(n / 5) * 5);
}

/** Minutes d'un bloc : 1 min par série, et le repos après chaque série ; en superset, un seul repos par paire. */
function dureeDuBloc(b: Bloc): number {
  const series = b.items.reduce((n, i) => n + i.series, 0);
  if (b.type === 'superset') return series + (Math.max(...b.items.map((i) => i.series)) * reposDe(...b.items.map((i) => i.exo))) / 60;
  return series + b.items.reduce((n, i) => n + i.series * reposDe(i.exo), 0) / 60;
}

/**
 * Durée estimée, échauffement compris : les durées du cahier des charges, moins le repos gagné depuis la décision du 23/12
 * (1 min 30 au plus). Fessiers 45 min (S1-8), 1 h 05 (S9-13), 1 h au cycle 2 en 4 séances, 1 h 10 en 3 séances ; Haut du
 * corps 45 min (S1-2) puis 1 h 05 ; Tirage 1 h 05 ; Poussée 1 h ; Bonus 45 min. Séance allégée : environ 60 % (moitié des
 * séries). Exercice de jambes en fin de séance : sa durée en plus. Séance en plus : 8 min d'échauffement, puis la durée de chaque bloc.
 */
export function dureeEstimee(s: Seance, semaine: number, formule: 3 | 4): number {
  let d: number;
  let jambes = 0; // déjà à ses séries réelles, même en semaine allégée
  if (s.id === 'en-plus') {
    d = s.blocs.reduce((n, b) => n + dureeDuBloc(b), 8);
  } else if (s.id === 'fessiers-a' || s.id === 'fessiers-b') {
    d = semaine <= 8 ? 45 : semaine <= 13 ? 65 : formule === 4 ? 60 : 70;
    for (const b of s.blocs) if (b.items.every((i) => exercice(i.exo).zone === 'jambes')) jambes += dureeDuBloc(b);
  } else if (s.id === 'haut-du-corps') {
    d = semaine <= 2 ? 45 : 65;
  } else if (s.id === 'bonus') {
    d = 45;
  } else {
    d = s.id === 'poussee' ? 60 : 65;
  }
  if (s.allegee && s.id !== 'en-plus') d *= 0.6;
  return arrondi5(d + jambes);
}

/** Durée estimée de la séance pour la semaine en cours. */
export function dureeDe(app: EtatApp, s: Seance, aujourdhui: DateISO): number {
  const sr = semaineReelle(app, aujourdhui);
  return dureeEstimee(s, sr.semaineProgramme, formuleDeLaSemaine(app, sr.lundi));
}

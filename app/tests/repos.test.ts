/** Temps de repos (décision de Mewen, 23/12) : 1 min 30 pour les gros muscles, 1 min pour les petits, jamais plus. */
import { describe, expect, it } from 'vitest';
import { exercice, reposDe } from '../src/moteur/bibliotheque';
import { EXERCICES } from '../src/moteur/exercices';
import { dureeEstimee } from '../src/moteur/duree';
import { nouveauFilm, dropsetFait, etapeSuivante, repondre, serieTerminee } from '../src/moteur/film';
import { CHOIX_EN_PLUS, seanceEnPlus } from '../src/moteur/seanceEnPlus';
import { preparer } from '../src/moteur/preparation';
import { seancesDeLaSemaine } from '../src/moteur/semaine';
import type { EtatApp } from '../src/moteur/etat';
import type { Seance } from '../src/moteur/seances';
import { SCENARIOS } from './scenarios';

const GROS = ['fessiers', 'quadriceps', 'ischios', 'dos', 'pecs'];

/** Joue la séance écran par écran et additionne les vrais repos et les vraies séries. */
function jouer(app: EtatApp, s: Seance, date: string): { series: number; repos: number } {
  let f = nouveauFilm(app, s, 10, date, 0);
  let [series, repos] = [0, 0];
  while (f.etape.t !== 'fin') {
    const e = f.etape;
    if (e.t === 'repos') repos += e.duree;
    if (e.t === 'serie') series++;
    if (e.t === 'serie') f = serieTerminee(f, app);
    else if (e.t === 'question') f = repondre(f, app, '2-4');
    else if (e.t === 'dropset') f = dropsetFait(f);
    else f = etapeSuivante(f);
  }
  return { series, repos };
}

describe('Temps de repos', () => {
  it('chaque exercice : 90 s dès qu’un gros muscle travaille, sinon 60 s', () => {
    for (const e of EXERCICES) expect(reposDe(e.id), e.id).toBe(e.muscles.some((m) => GROS.includes(m)) ? 90 : 60);
  });

  it('exemples donnés par Mewen', () => {
    for (const id of ['hip-thrust-barre', 'squat-machine', 'leg-curl', 'chest-press-machine', 'tirage-vertical'])
      expect(reposDe(id), id).toBe(90);
    for (const id of ['curl-pupitre-haltere', 'extension-poulie-corde', 'developpe-epaules-halteres-assis', 'planche', 'oiseau-machine'])
      expect(reposDe(id), id).toBe(60);
  });

  it('dans les séances : jamais plus de 90 s ; superset : le plus long des deux', () => {
    for (const [nom, s] of Object.entries(SCENARIOS)) {
      const app = s.etat();
      if (s.date < app.depart) continue; // pas encore de séance
      for (const seance of seancesDeLaSemaine(app, s.date)) {
        const { exos, semaine } = preparer(app, seance, 10, s.date);
        for (const x of exos) {
          const ensemble = x.paire === null ? [x] : exos.filter((y) => y.paire === x.paire);
          const attendu = Math.max(...ensemble.map((y) => reposDe(y.item.exo)));
          expect(x.repos, `${nom} S${semaine} ${exercice(x.item.exo).nom}`).toBe(attendu);
          expect(x.repos).toBeLessThanOrEqual(90);
        }
      }
    }
  });

  it('séance en plus : la durée affichée suit les vrais repos, un seul par paire en superset', () => {
    for (const [nom, sc] of Object.entries(SCENARIOS)) {
      const app = sc.etat();
      if (sc.date < app.depart) continue;
      for (const { choix } of CHOIX_EN_PLUS) {
        const s = seanceEnPlus(app, sc.date, choix);
        const prevues = s.blocs.reduce((n, b) => n + b.items.reduce((k, i) => k + i.series, 0), 0);
        const { series, repos } = jouer(app, s, sc.date);
        if (series !== prevues || series === 0) continue; // séance test : une série de plus par exercice, non comptée
        // 8 min d'échauffement, 1 min par série, les repos joués ; arrondi à 5 min, et le dernier repos (jamais joué)
        const vraie = 8 + series + repos / 60;
        expect(Math.abs(dureeEstimee(s, 1, 4) - vraie), `${nom} ${choix}`).toBeLessThanOrEqual(4);
      }
    }
  });
});

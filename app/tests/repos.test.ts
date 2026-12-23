/** Temps de repos (décision de Mewen, 23/12) : 1 min 30 pour les gros muscles, 1 min pour les petits, jamais plus. */
import { describe, expect, it } from 'vitest';
import { exercice, reposDe } from '../src/moteur/bibliotheque';
import { EXERCICES } from '../src/moteur/exercices';
import { preparer } from '../src/moteur/preparation';
import { seancesDeLaSemaine } from '../src/moteur/semaine';
import { SCENARIOS } from './scenarios';

const GROS = ['fessiers', 'quadriceps', 'ischios', 'dos', 'pecs'];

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
});

/** Séance en plus : elle suit les mêmes règles que les séances prévues de la semaine. */
import { describe, expect, it } from 'vitest';
import { CHOIX_EN_PLUS, seanceEnPlus } from '../src/moteur/seanceEnPlus';
import { seancesDeLaSemaine } from '../src/moteur/semaine';
import { SCENARIOS } from './scenarios';

describe('Séance en plus', () => {
  // Semaine ordinaire, semaine 13 (transition), semaine de reprise, cycle 2
  for (const nom of ['semaine-2-jeudi-repos', 'semaine-13', 'pause-5-semaines', 'nom-long']) {
    it(`${nom} : allégée et réserve comme les séances prévues`, () => {
      const s = SCENARIOS[nom]!;
      const app = s.etat();
      const prevue = seancesDeLaSemaine(app, s.date)[0]!;
      for (const { choix } of CHOIX_EN_PLUS) {
        const enPlus = seanceEnPlus(app, s.date, choix);
        expect(enPlus.allegee, choix).toBe(prevue.allegee);
        expect(enPlus.reserve, choix).toBe(prevue.reserve);
      }
    });
  }
});

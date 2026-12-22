/**
 * Les charges sur le programme entier, avec l'app complète : 4 profils de réponses (tout va bien, trop facile,
 * réaliste au hasard, souvent dur) et 3 réglages de « Mon plus petit disque ». Voir tests/audit-charges.ts.
 */
import { describe, expect, it } from 'vitest';
import { type TailleDisque, avecPlusPetitDisque, materielParDefaut, mesure } from '../src/moteur';
import { PROFILS, parcourir, plusLourde, verifier } from './audit-charges';

describe('Charges sur les 25 semaines, app complète', () => {
  for (const disque of [2500, 1250, 5000] as TailleDisque[]) {
    for (const profil of PROFILS) {
      it(`${profil.nom}, plus petit disque ${disque / 1000} kg : charges réelles, un pas à la fois, une hausse par semaine, jamais après « dur »`, () => {
        const m = avecPlusPetitDisque(materielParDefaut(), disque);
        for (let graine = 1; graine <= 5; graine++) {
          const pc = parcourir(profil, graine * 31 + disque, m);
          expect(pc.app.journal.length).toBeGreaterThan(60);
          expect(verifier(pc, m)).toEqual([]);
        }
      });
    }
  }

  it('quand tout va bien, chaque exercice fait souvent finit plus lourd ou avec plus de répétitions', () => {
    const m = materielParDefaut();
    const pc = parcourir(PROFILS[0]!, 1, m);
    for (const [id, l] of pc.passages) {
      const faits = l.filter((p) => !p.test && !p.allegee && !p.leste);
      if (faits.length < 6) continue;
      const premier = faits[0]!;
      const dernier = faits[faits.length - 1]!;
      const c0 = mesure(plusLourde(premier, m)!, m);
      const c1 = mesure(plusLourde(dernier, m)!, m);
      const r0 = Math.max(...premier.series.map((s) => s.cible));
      const r1 = Math.max(...dernier.series.map((s) => s.cible));
      expect(c1 > c0 || (c1 === c0 && r1 > r0), `${id} : ${c0} g × ${r0} → ${c1} g × ${r1}`).toBe(true);
    }
  });
});

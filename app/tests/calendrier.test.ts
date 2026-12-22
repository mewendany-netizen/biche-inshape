/** Règles de repos et jours des séances. */
import { describe, expect, it } from 'vitest';
import { JOURS_DE_SALLE_DEFAUT, NUMERO_JOUR, placerSemaine, respecteLesRegles, versAPlacer } from '../src/moteur/calendrier';
import { semaineType } from '../src/moteur/programme';
import { ajouterJours, jourDeLaSemaine } from '../src/moteur/rythme';
import { contexteSemaine } from '../src/moteur/seances';

const LUNDI = '2027-03-01';

describe('Règles du calendrier', () => {
  it('les jours proposés par le programme respectent les 3 règles, chaque semaine, dans les 2 formules', () => {
    for (let w = 1; w <= 25; w++) {
      for (const formule of [3, 4] as const) {
        const s = versAPlacer(semaineType(contexteSemaine(w, { formule })));
        expect(respecteLesRegles(s.map((x) => ({ s: x, jour: x.jour }))), `S${w} F${formule}`).toBe(true);
      }
    }
  });
  it('avec les jours de salle par défaut, chaque séance garde son jour', () => {
    for (const w of [1, 2, 5, 10, 14, 20]) {
      const seances = semaineType(contexteSemaine(w));
      const p = placerSemaine(versAPlacer(seances), JOURS_DE_SALLE_DEFAUT, LUNDI, [], LUNDI);
      for (const x of seances) expect(p.get(x.id), `S${w} ${x.id}`).toBe(ajouterJours(LUNDI, NUMERO_JOUR[x.jour]));
    }
  });
  it('jours de salle changés (mardi, jeudi, samedi) : les séances sont replacées en respectant les règles', () => {
    const s = versAPlacer(semaineType(contexteSemaine(6)));
    const p = placerSemaine(s, [1, 3, 5], LUNDI, [], LUNDI);
    expect([...p.values()].every((d) => d !== null)).toBe(true);
    const poses = s.map((x) => ({ s: x, jour: jourDeLaSemaine(p.get(x.id) as string) }));
    expect(respecteLesRegles(poses)).toBe(true);
    expect(poses.map((x) => x.jour)).toEqual([1, 3, 5]); // ordre du programme gardé
  });
  it('séance manquée : décalée au prochain jour libre qui respecte les règles, sinon sautée', () => {
    // Semaine 2 : Fessiers A lundi manquée, on est mardi. Haut du corps n'a pas de bras en commun avec Fessiers A.
    const s2 = versAPlacer(semaineType(contexteSemaine(2)));
    const p2 = placerSemaine(s2, JOURS_DE_SALLE_DEFAUT, LUNDI, [], ajouterJours(LUNDI, 1));
    expect(p2.get('fessiers-a')).not.toBeNull();
    // Semaine 5 : les 3 séances travaillent les bras ; lundi manqué, il ne reste pas assez de jours espacés.
    const s5 = versAPlacer(semaineType(contexteSemaine(5)));
    const p5 = placerSemaine(s5, JOURS_DE_SALLE_DEFAUT, LUNDI, [], ajouterJours(LUNDI, 1));
    expect(p5.get('haut-du-corps')).toBe(ajouterJours(LUNDI, 2));
    expect(p5.get('fessiers-b')).toBe(ajouterJours(LUNDI, 4));
    expect(p5.get('fessiers-a')).toBeNull();
  });
  it('les séances faites restent à leur date et comptent dans les règles', () => {
    const s = versAPlacer(semaineType(contexteSemaine(14)));
    const p = placerSemaine(s, JOURS_DE_SALLE_DEFAUT, LUNDI, [{ id: 'fessiers-a', date: ajouterJours(LUNDI, 0) }], LUNDI);
    expect(p.has('fessiers-a')).toBe(false);
    expect(p.get('fessiers-b')).not.toBe(ajouterJours(LUNDI, 1));
  });
});

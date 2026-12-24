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
    // Semaine 5 : les bras en fin de séance Fessiers ne comptent pas (décision du 24/12) : mardi, puis Haut du corps mercredi.
    const s5 = versAPlacer(semaineType(contexteSemaine(5)));
    const p5 = placerSemaine(s5, JOURS_DE_SALLE_DEFAUT, LUNDI, [], ajouterJours(LUNDI, 1));
    expect(p5.get('fessiers-a')).toBe(ajouterJours(LUNDI, 1));
    expect(p5.get('haut-du-corps')).toBe(ajouterJours(LUNDI, 2));
    expect(p5.get('fessiers-b')).toBe(ajouterJours(LUNDI, 4));
    // Il ne reste que vendredi et samedi : les 2 séances fessiers ne tiennent pas, une est sautée.
    const fin = placerSemaine(s5, JOURS_DE_SALLE_DEFAUT, LUNDI, [], ajouterJours(LUNDI, 4));
    expect([fin.get('fessiers-a'), fin.get('fessiers-b')].filter((d) => d === null)).toHaveLength(1);
  });
  it('les séances faites restent à leur date et comptent dans les règles', () => {
    const s = versAPlacer(semaineType(contexteSemaine(14)));
    const p = placerSemaine(s, JOURS_DE_SALLE_DEFAUT, LUNDI, [{ id: 'fessiers-a', date: ajouterJours(LUNDI, 0) }], LUNDI);
    expect(p.has('fessiers-a')).toBe(false);
    expect(p.get('fessiers-b')).not.toBe(ajouterJours(LUNDI, 1));
  });

  it('toutes les combinaisons de jours de salle : chaque séance a sa place dès qu’il y a autant de jours que de séances', () => {
    for (const formule of [3, 4] as const)
      for (let w = 1; w <= 25; w++) {
        const seances = semaineType(contexteSemaine(w, { formule }));
        const s = versAPlacer(seances);
        for (let masque = 1; masque < 128; masque++) {
          const jours = [0, 1, 2, 3, 4, 5, 6].filter((j) => masque & (1 << j));
          if (jours.length < s.filter((x) => !x.facultative).length) continue;
          const p = placerSemaine(s, jours, LUNDI, [], LUNDI);
          for (const x of s) if (!x.facultative) expect(p.get(x.id), `S${w} F${formule} ${jours} ${x.id}`).not.toBeNull();
        }
      }
  }, 120_000);

  it('48 h entre deux séances du haut du corps, mais pas avec les bras en fin de séance Fessiers', () => {
    const s = versAPlacer(semaineType(contexteSemaine(14)));
    const de = (id: string) => s.find((x) => x.id === id)!;
    expect(
      respecteLesRegles([
        { s: de('tirage'), jour: 1 },
        { s: de('poussee'), jour: 2 },
      ]),
    ).toBe(false);
    expect(
      respecteLesRegles([
        { s: de('tirage'), jour: 1 },
        { s: de('poussee'), jour: 3 },
      ]),
    ).toBe(true);
    const s10 = versAPlacer(semaineType(contexteSemaine(10))); // Fessiers A finit par un superset bras
    expect(respecteLesRegles(s10.filter((x) => x.id !== 'fessiers-b').map((x, k) => ({ s: x, jour: k })))).toBe(true);
  });
});

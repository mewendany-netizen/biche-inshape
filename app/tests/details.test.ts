/** Textes du bouton « i ». */
import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../src/moteur/exercices';
import { DETAILS, detail } from '../src/ui/donnees/details';

describe('Textes du bouton « i »', () => {
  it('chaque exercice de la bibliothèque a son texte, et aucun texte ne vise un exercice inconnu', () => {
    const ids = EXERCICES.map((e) => e.id).sort();
    expect(ids).toHaveLength(77);
    expect(Object.keys(DETAILS).sort()).toEqual(ids);
    for (const id of ids) expect(detail(id).length).toBeGreaterThan(40);
  });

  it('une ou deux phrases maximum, chacune finie par un point', () => {
    for (const [id, t] of Object.entries(DETAILS)) {
      const phrases = t.split(/(?<=\.)\s+(?=[A-ZÀ-Ý])/u);
      expect(phrases.length, id).toBeLessThanOrEqual(2);
      expect(t.endsWith('.'), id).toBe(true);
    }
  });

  it('pas deux exercices avec le même texte', () => {
    const textes = Object.values(DETAILS);
    expect(new Set(textes).size).toBe(textes.length);
  });

  it('un exercice inconnu est signalé', () => {
    expect(() => detail('inconnu')).toThrow();
  });
});

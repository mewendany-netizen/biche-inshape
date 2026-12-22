/** Semaines faites, biche, reprise. */
import { describe, expect, it } from 'vitest';
import { ajouterJours, chronologie, jourDeLaSemaine, lundiDe, numeroCitation, palierBiche, semaineEnCours } from '../src/moteur/rythme';

const DEPART = '2027-01-04'; // un lundi
const jour = (semaineReelle: number, j = 0) => ajouterJours(DEPART, (semaineReelle - 1) * 7 + j);

describe('Dates', () => {
  it('jours de la semaine et lundis', () => {
    expect(jourDeLaSemaine('2027-01-04')).toBe(0);
    expect(jourDeLaSemaine('2027-01-10')).toBe(6);
    expect(lundiDe('2027-01-10')).toBe('2027-01-04');
    expect(lundiDe('2027-01-04')).toBe('2027-01-04');
    expect(ajouterJours('2027-02-27', 2)).toBe('2027-03-01');
  });
});

describe('Le programme avance en semaines faites', () => {
  it('une semaine avec au moins 1 séance compte ; une semaine vide est refaite', () => {
    const seances = [jour(1), jour(1, 4), jour(3, 2)]; // semaine réelle 2 vide
    const c = chronologie(DEPART, seances, jour(4, 1));
    expect(c.map((s) => [s.semaineProgramme, s.statut])).toEqual([
      [1, 'comptee'],
      [2, 'vide'],
      [2, 'comptee'],
      [3, 'en-cours'],
    ]);
  });
  it('35 semaines réelles : semaines vides isolées et coupure de 5 semaines avec reprise allégée', () => {
    // Semaines réelles sans séance : 5, 9, 15, puis la coupure 20 à 24 ; reprise la semaine réelle 25.
    const vides = new Set([5, 9, 15, 20, 21, 22, 23, 24]);
    const seances: string[] = [];
    for (let w = 1; w <= 36; w++) if (!vides.has(w)) seances.push(jour(w, 0), jour(w, 2));
    const c = chronologie(DEPART, seances, jour(36, 6));
    const reprise = c[24];
    expect(reprise?.reprise).toBe(true);
    expect(reprise?.statut).toBe('reprise');
    expect(c[25]?.semaineProgramme).toBe(reprise?.semaineProgramme); // la reprise ne compte pas
    // 36 semaines réelles − 8 vides − 1 reprise = 27 semaines qui comptent : le programme est fini.
    const comptees = c.filter((s) => s.statut === 'comptee').length;
    expect(comptees).toBe(25);
    expect(c[c.length - 1]?.statut).toBe('fin');
    // Jamais de saut : la semaine du programme monte de 0 ou 1 d'une semaine réelle à la suivante.
    for (let k = 1; k < c.length; k++) expect((c[k]?.semaineProgramme ?? 0) - (c[k - 1]?.semaineProgramme ?? 0)).toBeGreaterThanOrEqual(0);
    for (let k = 1; k < c.length; k++) expect((c[k]?.semaineProgramme ?? 0) - (c[k - 1]?.semaineProgramme ?? 0)).toBeLessThanOrEqual(1);
  });
  it('3 semaines vides : pas de semaine de reprise (seulement « sans augmentation » par exercice)', () => {
    const seances = [jour(1), jour(5)];
    const s = semaineEnCours(DEPART, seances, jour(5, 3));
    expect(s.videsAvant).toBe(3);
    expect(s.reprise).toBe(false);
  });
});

describe('La biche', () => {
  it("grandit le dimanche d'une semaine qui a compté ; palier = semaine du programme", () => {
    const seances = [jour(1, 0)];
    expect(palierBiche(DEPART, seances, jour(1, 5))).toBe(1);
    expect(palierBiche(DEPART, seances, jour(1, 6))).toBe(2); // dimanche
    expect(palierBiche(DEPART, seances, jour(2, 0))).toBe(2);
    // semaine 2 vide : elle dort et garde son palier
    expect(palierBiche(DEPART, seances, jour(2, 6))).toBe(2);
    expect(palierBiche(DEPART, seances, jour(3, 0))).toBe(2);
  });
  it("palier toujours égal à la semaine du programme, sauf le dimanche d'une semaine qui a compté", () => {
    const vides = new Set([4, 7, 8, 9, 10, 11]);
    const seances: string[] = [];
    for (let w = 1; w <= 30; w++) if (!vides.has(w)) seances.push(jour(w, 1));
    for (let d = 0; d < 30 * 7; d++) {
      const date = ajouterJours(DEPART, d);
      const s = semaineEnCours(DEPART, seances, date);
      const p = palierBiche(DEPART, seances, date);
      const dimancheCompte = jourDeLaSemaine(date) === 6 && s.seances > 0 && !s.reprise && s.statut !== 'fin';
      expect(p, date).toBe(Math.min(25, s.semaineProgramme + (dimancheCompte ? 1 : 0)));
    }
  });
  it('la semaine de reprise ne fait pas grandir la biche', () => {
    const seances = [jour(1, 0), jour(7, 0)]; // semaines 2 à 6 vides (5 semaines)
    expect(semaineEnCours(DEPART, seances, jour(7, 6)).reprise).toBe(true);
    expect(palierBiche(DEPART, seances, jour(7, 6))).toBe(2);
  });
});

describe('Citations', () => {
  it('jour 1 de la semaine 1 = phrase 1, 7 par semaine du programme, 175 au total', () => {
    expect(numeroCitation(1, '2027-01-04')).toBe(1);
    expect(numeroCitation(1, '2027-01-10')).toBe(7);
    expect(numeroCitation(2, '2027-01-11')).toBe(8);
    expect(numeroCitation(25, '2027-01-10')).toBe(175);
  });
  it('une semaine refaite réaffiche ses 7 phrases', () => {
    const seances = [jour(1)];
    const s2 = semaineEnCours(DEPART, seances, jour(2, 3)).semaineProgramme;
    const s3 = semaineEnCours(DEPART, seances, jour(3, 3)).semaineProgramme; // semaine 2 vide : refaite
    expect(numeroCitation(s2, jour(2, 3))).toBe(numeroCitation(s3, jour(3, 3)));
  });
});

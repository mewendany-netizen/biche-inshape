/** Charges possibles, pas, arrondis, textes. */
import { describe, expect, it } from 'vitest';
import {
  type Charge,
  baisserPourcent,
  categoriePas,
  chargeApproche,
  chargeDepart,
  dropset,
  normaliser,
  precedente,
  suivante,
} from '../src/moteur/charges';
import { avecBarre, avecHalteres, avecMachine, avecPlusPetitDisque, disqueSuivant, materielParDefaut } from '../src/moteur/materiel';
import { kg, texteCharge } from '../src/moteur/textesCharges';
import { CHEST_PRESS, CURL_EZ, ELEVATIONS, HIP_THRUST_BARRE, PLANCHE_LESTEE, PRESSE, RDL, SQUAT_GOBELET } from './aides';

const M = materielParDefaut();
const h = (gr: number, nb: 1 | 2 = 2): Charge => ({ type: 'halteres', nb, g: gr });
const barre = (parCote: number): Charge => ({ type: 'barre', barre: 'droite', parCote });

describe('Affichage des poids', () => {
  it('écrit les kilos à la française, sans arrondi caché', () => {
    expect(kg(2500)).toBe('2,5 kg');
    expect(kg(1250)).toBe('1,25 kg');
    expect(kg(22500)).toBe('22,5 kg');
    expect(kg(20000)).toBe('20 kg');
    expect(kg(500)).toBe('0,5 kg');
  });
  it('barre en charge totale avec le détail à charger', () => {
    const m = avecPlusPetitDisque(M, 1250);
    expect(texteCharge(barre(1250), m)).toBe('22,5 kg (barre + 1,25 kg de chaque côté)');
    expect(texteCharge(barre(0), m)).toBe('20 kg (barre seule)');
    expect(texteCharge({ type: 'barre', barre: 'ez', parCote: 2500 }, m)).toBe('12 kg (barre EZ + 2,5 kg de chaque côté)');
  });
  it('presse en poids ajouté', () => {
    expect(texteCharge({ type: 'disques', machine: 'presse', parCote: 2500 }, M)).toBe('Chariot + 2,5 kg de chaque côté');
    expect(texteCharge({ type: 'disques', machine: 'presse', parCote: 0 }, M)).toBe('Chariot seul');
  });
  it('haltères, crans, poids du corps', () => {
    expect(texteCharge(h(2000), M)).toBe('2 × 2 kg');
    expect(texteCharge(h(4000, 1), M)).toBe('4 kg');
    expect(texteCharge({ type: 'crans', machine: 'x', cran: 3 }, M)).toBe('Cran 3');
    expect(texteCharge({ type: 'corps', lest: null }, M)).toBe('Poids du corps');
    expect(texteCharge({ type: 'corps', lest: { nb: 2, g: 1000 } }, M)).toBe('Poids du corps + 2 × 1 kg');
  });
});

describe('Un pas de charge', () => {
  it("haltères : l'haltère suivant de « Mes haltères » (1 à 10, puis 12, 14, 16)", () => {
    expect(suivante(h(1000), RDL.equipement, M)).toEqual(h(2000));
    expect(suivante(h(10000), RDL.equipement, M)).toEqual(h(12000));
    expect(suivante(h(16000), RDL.equipement, M)).toBeNull();
    expect(precedente(h(1000), RDL.equipement, M)).toBeNull();
  });
  it("un haltère retiré de la liste n'est plus jamais proposé", () => {
    const m = avecHalteres(M, [1000, 2000, 4000, 5000]);
    expect(suivante(h(2000), RDL.equipement, m)).toEqual(h(4000));
    expect(precedente(h(4000), RDL.equipement, m)).toEqual(h(2000));
  });
  it('barre : le plus petit disque de chaque côté', () => {
    expect(suivante(barre(0), HIP_THRUST_BARRE.equipement, M)).toEqual(barre(2500));
    const m = avecPlusPetitDisque(M, 1250);
    expect(suivante(barre(0), HIP_THRUST_BARRE.equipement, m)).toEqual(barre(1250));
    expect(precedente(barre(0), HIP_THRUST_BARRE.equipement, m)).toBeNull();
  });
  it('machine : 1 cran', () => {
    const c: Charge = { type: 'crans', machine: 'chest-press', cran: 2 };
    expect(suivante(c, CHEST_PRESS.equipement, M)).toEqual({ ...c, cran: 3 });
    expect(precedente({ ...c, cran: 1 }, CHEST_PRESS.equipement, M)).toBeNull();
  });
  it('poids du corps : la première charge ajoutée est celle de la bibliothèque', () => {
    expect(suivante({ type: 'corps', lest: null }, SQUAT_GOBELET.equipement, M)).toEqual({ type: 'corps', lest: { nb: 1, g: 4000 } });
  });
  it("« Je n'ai pas ce disque » : 1,25 → 2,5 → 5 kg", () => {
    expect(disqueSuivant(1250)).toBe(2500);
    expect(disqueSuivant(2500)).toBe(5000);
    expect(disqueSuivant(5000)).toBe(5000);
  });
});

describe('Taille du pas (règle « Hausse de charge »)', () => {
  const cat = (a: Charge, b: Charge, m = M) => categoriePas(a, b, m);
  it('exemples du cahier des charges', () => {
    // Barre de 20 à 22,5 kg : 12,5 %, cas 10-25 %
    expect(cat(barre(0), barre(1250), avecPlusPetitDisque(M, 1250))).toBe('moyen');
    // Haltères de 5 à 6 kg : 20 %
    expect(cat(h(5000), h(6000))).toBe('moyen');
    // Haltères de 1 à 2, 2 à 3, 3 à 4 kg : plus de 25 %
    expect(cat(h(1000), h(2000))).toBe('gros');
    expect(cat(h(2000), h(3000))).toBe('gros');
    expect(cat(h(3000), h(4000))).toBe('gros');
    // Cran 2 → 3 : +50 %
    expect(cat({ type: 'crans', machine: 'x', cran: 2 }, { type: 'crans', machine: 'x', cran: 3 })).toBe('gros');
  });
  it('limites : 10 % pile = petit pas, 25 % pile = cas 10-25 %', () => {
    expect(cat({ type: 'crans', machine: 'x', cran: 10 }, { type: 'crans', machine: 'x', cran: 11 })).toBe('petit');
    expect(cat(h(4000), h(5000))).toBe('moyen'); // 25 %
    expect(cat(h(10000), h(12000))).toBe('moyen'); // 20 %
  });
  it('presse : chariot inconnu compté 20 kg', () => {
    const a: Charge = { type: 'disques', machine: 'presse', parCote: 0 };
    const b: Charge = { type: 'disques', machine: 'presse', parCote: 2500 };
    expect(cat(a, b)).toBe('moyen'); // 20 → 25 kg : 25 %
    const m = avecMachine(M, 'presse', { type: 'disques', vide: 60000 });
    expect(cat(a, b, m)).toBe('petit'); // 60 → 65 kg : 8 %
  });
  it('barre EZ : 7 kg par défaut, le pas est gros', () => {
    const a: Charge = { type: 'barre', barre: 'ez', parCote: 0 };
    expect(cat(a, { ...a, parCote: 2500 })).toBe('gros'); // 7 → 12 kg
    expect(cat(a, { ...a, parCote: 2500 }, avecBarre(M, 'ez', null))).toBe('gros');
  });
  it('poids du corps : la première charge ajoutée compte comme un pas de moins de 10 %', () => {
    expect(cat({ type: 'corps', lest: null }, { type: 'corps', lest: { nb: 1, g: 4000 } })).toBe('petit');
  });
});

describe('Plus petite charge et arrondis', () => {
  it('baisse de 10 % arrondie au pas juste en dessous', () => {
    expect(baisserPourcent(h(10000), 10, RDL.equipement, M, true)).toEqual(h(9000));
    expect(baisserPourcent(h(12000), 10, RDL.equipement, M, true)).toEqual(h(10000));
    const m = avecPlusPetitDisque(M, 1250);
    expect(baisserPourcent(barre(1250), 10, HIP_THRUST_BARRE.equipement, m, true)).toEqual(barre(0));
  });
  it('garde-fou : 2 kg − 10 % = 1,8 kg, arrondi à 1 kg, soit −50 % : la charge reste', () => {
    expect(baisserPourcent(h(2000), 10, RDL.equipement, M, true)).toBeNull();
  });
  it('déjà à la plus petite charge : baisse impossible', () => {
    expect(baisserPourcent(h(1000), 10, RDL.equipement, M, true)).toBeNull();
    expect(baisserPourcent(barre(0), 10, HIP_THRUST_BARRE.equipement, M, true)).toBeNull();
    expect(baisserPourcent({ type: 'crans', machine: 'x', cran: 1 }, 10, CHEST_PRESS.equipement, M, true)).toBeNull();
  });
  it("dropset : −30 %, sauté s'il n'y a pas plus léger", () => {
    expect(dropset(h(2000), RDL.equipement, M)).toEqual(h(1000));
    expect(dropset(h(1000), RDL.equipement, M)).toBeNull();
    expect(dropset({ type: 'crans', machine: 'x', cran: 10 }, CHEST_PRESS.equipement, M)).toEqual({ type: 'crans', machine: 'x', cran: 7 });
  });
  it("séries d'approche : 40 % et 80 %, jamais en dessous du plus léger", () => {
    expect(chargeApproche(h(5000), 40, RDL.equipement, M)).toEqual(h(2000));
    expect(chargeApproche(h(5000), 80, RDL.equipement, M)).toEqual(h(4000));
    expect(chargeApproche(h(1000), 40, RDL.equipement, M)).toEqual(h(1000));
    expect(chargeApproche(barre(5000), 60, HIP_THRUST_BARRE.equipement, M)).toEqual(barre(0));
  });
});

describe('Vrais poids après un changement de réglage', () => {
  it("une charge qui n'existe plus est arrondie à la plus proche en dessous", () => {
    const m = avecHalteres(M, [1000, 2000, 4000]);
    expect(normaliser(h(3000), RDL.equipement, m)).toEqual({ charge: h(2000), recalibrer: false });
    const m2 = avecPlusPetitDisque(M, 2500);
    expect(normaliser(barre(1250), HIP_THRUST_BARRE.equipement, m2)).toEqual({ charge: barre(0), recalibrer: false });
    expect(normaliser(barre(3750), HIP_THRUST_BARRE.equipement, m2)).toEqual({ charge: barre(2500), recalibrer: false });
  });
  it('haltère plus léger que tous ceux de la liste : le plus léger disponible', () => {
    const m = avecHalteres(M, [2000, 3000]);
    expect(normaliser(h(1000), RDL.equipement, m).charge).toEqual(h(2000));
  });
  it('machine passée de « à crans » à « à disques » : séance test relancée', () => {
    const m = avecMachine(M, 'chest-press', { type: 'disques', vide: null });
    const n = normaliser({ type: 'crans', machine: 'chest-press', cran: 5 }, CHEST_PRESS.equipement, m);
    expect(n.recalibrer).toBe(true);
    expect(n.charge).toEqual({ type: 'disques', machine: 'chest-press', parCote: 0 });
  });
  it('charges de départ', () => {
    expect(chargeDepart(RDL.equipement, M)).toEqual(h(2000));
    expect(chargeDepart(ELEVATIONS.equipement, M)).toEqual(h(1000));
    expect(chargeDepart(PRESSE.equipement, M)).toEqual({ type: 'disques', machine: 'presse', parCote: 0 });
    expect(chargeDepart(CHEST_PRESS.equipement, M)).toEqual({ type: 'crans', machine: 'chest-press', cran: 1 });
    expect(chargeDepart(CURL_EZ.equipement, M)).toEqual({ type: 'barre', barre: 'ez', parCote: 0 });
    expect(chargeDepart(PLANCHE_LESTEE.equipement, M)).toEqual({ type: 'liste', g: 2500 });
  });
});

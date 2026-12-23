/** Séance test, hausses, baisses, plateaux. */
import { describe, expect, it } from 'vitest';
import type { Charge } from '../src/moteur/charges';
import { avecHalteres, avecMachine, materielParDefaut } from '../src/moteur/materiel';
import {
  type EtatExo,
  appliquerMateriel,
  cloturer,
  corrigerCharge,
  demarrer,
  nouvelEtat,
  pasPlusFin,
  serieCourante,
  valider,
} from '../src/moteur/progression';
import {
  ABDUCTION,
  CHEST_PRESS,
  ELEVATIONS,
  GAINAGE_LATERAL,
  HIP_THRUST_BARRE,
  PLANCHE_LESTEE,
  RDL,
  RETOUR_BIEN,
  ROWING,
  SQUAT_GOBELET,
  TRACTIONS,
  faire,
  seance,
} from './aides';

const M = materielParDefaut();
const h = (gr: number, nb: 1 | 2 = 2): Charge => ({ type: 'halteres', nb, g: gr });
const calibre = (e: EtatExo, charge: Charge, cible: number): EtatExo => ({ ...e, charge, cible, phase: { nom: 'normal' } });

describe('Séance test (calibrage)', () => {
  it('série 1 à la charge de départ, puis une question après chaque série ; +2 pas sur les gros exercices', () => {
    const e = nouvelEtat(RDL, M);
    let d = demarrer(RDL, e, M, { series: 3, allegee: false });
    expect(d.total).toBe(4); // échauffement + 3 séries prévues
    expect(serieCourante(d)).toMatchObject({ charge: h(2000), echauffement: true, question: true, cible: 10 });
    d = valider(d, RDL, M, '5+');
    expect(serieCourante(d)?.charge).toEqual(h(4000)); // +2 pas
    d = valider(d, RDL, M, '2-4');
    expect(serieCourante(d)?.charge).toEqual(h(4000));
    d = valider(d, RDL, M, '0-1');
    expect(serieCourante(d)?.charge).toEqual(h(3000)); // −1 pas
    d = valider(d, RDL, M, '2-4');
    const apres = cloturer(RDL, e, M, d, RETOUR_BIEN);
    expect(apres.charge).toEqual(h(3000)); // la dernière série devient la référence
    expect(apres.phase).toEqual({ nom: 'normal' });
    expect(apres.cible).toBe(10);
  });
  it('+1 pas sur les autres exercices', () => {
    const e = nouvelEtat(ROWING, M);
    const d = valider(demarrer(ROWING, e, M, { series: 3, allegee: false }), ROWING, M, '5+');
    expect(serieCourante(d)?.charge).toEqual(h(3000, 1));
  });
  it('encore « 5 ou plus » à la dernière série : le calibrage continue à la séance suivante', () => {
    const e = nouvelEtat(ROWING, M);
    const apres = seance(ROWING, e, M, {}, {}, ['5+']);
    expect(apres.charge).toEqual(h(5000, 1)); // 2 → 3 → 4 → 5 kg sur 4 séries
    expect(apres.phase).toEqual({ nom: 'calibrage', prochaine: h(6000, 1) });
    const d = demarrer(ROWING, apres, M, { series: 3, allegee: false });
    expect(d.total).toBe(3); // pas de nouvelle série « Test »
    expect(serieCourante(d)?.charge).toEqual(h(6000, 1));
  });
  it('« 0 à 1 » à la plus petite charge : répétitions −2, jamais sous 6', () => {
    const e = nouvelEtat(ELEVATIONS, M);
    let d = demarrer(ELEVATIONS, e, M, { series: 3, allegee: false });
    d = valider(d, ELEVATIONS, M, '0-1');
    expect(serieCourante(d)).toMatchObject({ charge: h(1000), cible: 8 });
    d = valider(d, ELEVATIONS, M, '0-1');
    expect(serieCourante(d)).toMatchObject({ charge: h(1000), cible: 6 });
    d = valider(d, ELEVATIONS, M, '0-1');
    expect(serieCourante(d)).toMatchObject({ charge: h(1000), cible: 6 });
  });
  it("les tractions et les gainages n'ont pas de séance test à questions", () => {
    expect(nouvelEtat(TRACTIONS, M).phase).toEqual({ nom: 'normal' });
    expect(nouvelEtat(GAINAGE_LATERAL, M).phase).toEqual({ nom: 'normal' });
    expect(demarrer(TRACTIONS, nouvelEtat(TRACTIONS, M), M, { series: 3, allegee: false }).series.every((s) => !s.question)).toBe(true);
  });
});

describe('Progression double', () => {
  const e0 = calibre(nouvelEtat(RDL, M), h(3000), 10);
  it("+1 répétition par séance tant qu'il n'y a ni « dur » ni « trop dur »", () => {
    expect(seance(RDL, e0, M).cible).toBe(11);
    expect(seance(RDL, e0, M, { ressenti: 'dur' }).cible).toBe(10);
    expect(seance(RDL, e0, M, { avis: 'trop dur' }).cible).toBe(10);
    expect(seance(RDL, e0, M, { ressenti: 'facile', avis: 'trop facile' }).cible).toBe(11);
  });
  it('+2 sur les fourchettes larges (bras, élévations latérales, oiseau)', () => {
    const e = calibre(nouvelEtat(ELEVATIONS, M), h(2000), 10);
    expect(seance(ELEVATIONS, e, M).cible).toBe(12);
    expect(seance(ELEVATIONS, { ...e, cible: 19 }, M).cible).toBe(20); // jamais au-dessus du haut
  });
  it("« trop dur » deux fois de suite : charge baissée d'un pas", () => {
    const e = calibre(nouvelEtat(RDL, M), h(4000), 11);
    const a = seance(RDL, e, M, { avis: 'trop dur' });
    expect(a.charge).toEqual(h(4000));
    expect(a.cible).toBe(11); // mêmes répétitions
    const b = seance(RDL, a, M, { avis: 'trop dur' });
    expect(b.charge).toEqual(h(3000));
    expect(b.tropDurDeSuite).toBe(0);
    // « trop dur » puis « bien » : le compteur repart de zéro
    expect(seance(RDL, a, M, { avis: 'bien' }).tropDurDeSuite).toBe(0);
  });
  it('« trop dur » deux fois à la plus petite charge : répétitions −2, jamais sous 6', () => {
    const e = calibre(nouvelEtat(RDL, M), h(1000), 10);
    const b = seance(RDL, seance(RDL, e, M, { avis: 'trop dur' }), M, { avis: 'trop dur' });
    expect(b.charge).toEqual(h(1000));
    expect(b.cible).toBe(8);
  });
  it("cycle 2 : les répétitions n'augmentent que sur « bien » ou « trop facile »", () => {
    expect(seance(RDL, e0, M, { cycle: 2, avis: null }).cible).toBe(10);
    expect(seance(RDL, e0, M, { cycle: 2, avis: 'bien' }).cible).toBe(11);
    expect(seance(RDL, e0, M, { cycle: 2, avis: 'trop facile' }).cible).toBe(11);
  });
  it('un exercice pas terminé ne change rien', () => {
    const d = valider(demarrer(RDL, e0, M, { series: 3, allegee: false }), RDL, M);
    expect(cloturer(RDL, e0, M, d, RETOUR_BIEN)).toBe(e0);
  });
});

describe('Hausse de charge : pas de 10 % ou moins', () => {
  it('la charge monte, les répétitions repartent du bas', () => {
    const e = calibre(nouvelEtat(CHEST_PRESS, M), { type: 'crans', machine: 'chest-press', cran: 10 }, 12);
    const a = seance(CHEST_PRESS, e, M, { semaine: 5 });
    expect(a.charge).toEqual({ type: 'crans', machine: 'chest-press', cran: 11 });
    expect(a.cible).toBe(8);
    expect(a.derniereHausse).toBe(5);
  });
  it('poids du corps : la première charge ajoutée arrive directement', () => {
    const e = calibre(nouvelEtat(SQUAT_GOBELET, M), { type: 'corps', lest: null }, 12);
    const a = seance(SQUAT_GOBELET, e, M);
    expect(a.charge).toEqual({ type: 'corps', lest: { nb: 1, g: 4000 } });
    expect(a.cible).toBe(10);
  });
});

describe('Hausse de charge : pas de 10 à 25 %', () => {
  it("8-12 → monte jusqu'à 15, puis le pas, puis repart du bas", () => {
    const e = calibre(nouvelEtat(ROWING, M), h(5000, 1), 12);
    let s = seance(ROWING, e, M, { semaine: 6 });
    expect(s.phase).toEqual({ nom: 'depassement' });
    expect([s.cible, s.charge]).toEqual([13, h(5000, 1)]);
    s = seance(ROWING, s, M, { semaine: 6 });
    s = seance(ROWING, s, M, { semaine: 7 });
    expect(s.cible).toBe(15);
    s = seance(ROWING, s, M, { semaine: 7 });
    expect(s.charge).toEqual(h(6000, 1));
    expect(s.cible).toBe(8);
    expect(s.phase).toEqual({ nom: 'normal' });
  });
  it("10-20 → monte jusqu'à 25 sur les fourchettes larges", () => {
    const e = calibre(nouvelEtat(ELEVATIONS, M), h(5000), 20);
    let s = e;
    for (let i = 0; i < 3; i++) s = seance(ELEVATIONS, s, M, { semaine: 10 + i });
    expect(s.cible).toBe(25);
    s = seance(ELEVATIONS, s, M, { semaine: 20 });
    expect(s.charge).toEqual(h(6000));
    expect(s.cible).toBe(10);
  });
  it('abductions : +5 au-dessus du haut, mais +1 répétition par séance', () => {
    const e = calibre(nouvelEtat(ABDUCTION, M), { type: 'crans', machine: 'abduction', cran: 5 }, 19);
    expect(seance(ABDUCTION, e, M).cible).toBe(20);
    let s = calibre(e, { type: 'crans', machine: 'abduction', cran: 5 }, 20);
    for (let i = 0; i < 5; i++) s = seance(ABDUCTION, s, M, { semaine: i });
    expect(s.cible).toBe(25);
  });
});

describe('Hausse de charge : pas de plus de 25 % (montée série par série)', () => {
  const e = calibre(nouvelEtat(ELEVATIONS, M), h(1000), 20);
  it("seule la 1re série passe à la nouvelle charge, au bas ; les autres restent à l'ancienne, au haut", () => {
    const a = seance(ELEVATIONS, e, M, { semaine: 4 });
    expect(a.phase).toEqual({ nom: 'montee', nouvelle: h(2000), series: 1 });
    const d = demarrer(ELEVATIONS, a, M, { series: 3, allegee: false });
    expect(d.series.map((s) => [s.charge, s.cible, s.question])).toEqual([
      [h(2000), 10, true],
      [h(1000), 20, false],
      [h(1000), 20, false],
    ]);
  });
  it("« 2 ou plus » : une série de plus à la nouvelle charge, jusqu'à ce que toutes y soient", () => {
    let s = seance(ELEVATIONS, e, M, { semaine: 4 });
    s = seance(ELEVATIONS, s, M, { semaine: 4 }, {}, ['2-4']); // même semaine : ce n'est pas une nouvelle hausse
    expect(s.phase).toEqual({ nom: 'montee', nouvelle: h(2000), series: 2 });
    const d = demarrer(ELEVATIONS, s, M, { series: 3, allegee: false });
    expect(d.series.map((x) => x.question)).toEqual([false, true, false]); // question après la dernière série à la nouvelle charge
    s = seance(ELEVATIONS, s, M, { semaine: 5 }, {}, ['5+']);
    expect(s.phase).toEqual({ nom: 'normal' });
    expect(s.charge).toEqual(h(2000));
    expect(s.cible).toBe(10);
  });
  it("« 0 ou 1 » : retour à l'ancienne charge pour 2 séances, jusqu'à 5 au-dessus du haut, puis nouvel essai", () => {
    let s = seance(ELEVATIONS, e, M, { semaine: 4 });
    s = seance(ELEVATIONS, s, M, { semaine: 5 }, {}, ['0-1']);
    expect(s.phase).toEqual({ nom: 'retour', nouvelle: h(2000), seancesFaites: 0 });
    let d = demarrer(ELEVATIONS, s, M, { series: 3, allegee: false });
    expect(d.series.map((x) => [x.charge, x.cible])).toEqual([
      [h(1000), 23],
      [h(1000), 23],
      [h(1000), 23],
    ]);
    s = seance(ELEVATIONS, s, M, { semaine: 5 });
    d = demarrer(ELEVATIONS, s, M, { series: 3, allegee: false });
    expect(d.series[0]?.cible).toBe(25);
    s = seance(ELEVATIONS, s, M, { semaine: 6 });
    expect(s.phase).toEqual({ nom: 'montee', nouvelle: h(2000), series: 1 });
  });
  it('ressenti « dur » à la fin du retour : pas de nouvel essai tout de suite (jamais de hausse après « dur »)', () => {
    let s = seance(ELEVATIONS, e, M, { semaine: 4 });
    s = seance(ELEVATIONS, s, M, { semaine: 5 }, {}, ['0-1']);
    s = seance(ELEVATIONS, s, M, { semaine: 5 }); // 1re séance de retour (haut + 3)
    s = seance(ELEVATIONS, s, M, { semaine: 6, ressenti: 'dur' }); // 2e séance de retour, ressenti « dur »
    expect(s.phase).toEqual({ nom: 'retour', nouvelle: h(2000), seancesFaites: 1 });
    expect(
      demarrer(ELEVATIONS, s, M, { series: 3, allegee: false }).series.every((x) => x.charge.type === 'halteres' && x.charge.g === 1000),
    ).toBe(true);
    s = seance(ELEVATIONS, s, M, { semaine: 7, avis: 'trop dur' }); // « trop dur » : toujours pas
    expect(s.phase.nom).toBe('retour');
    s = seance(ELEVATIONS, s, M, { semaine: 8 }); // une séance « bien » : le nouvel essai revient
    expect(s.phase).toEqual({ nom: 'montee', nouvelle: h(2000), series: 1 });
  });
  it("« trop dur » deux fois pendant la montée : retour à l'ancienne charge, jamais un pas en dessous", () => {
    let s = seance(ELEVATIONS, e, M, { semaine: 4 }); // montée vers 2 kg, ancienne charge 1 kg
    s = { ...s, charge: h(2000), phase: { nom: 'montee', nouvelle: h(3000), series: 1 }, cible: 20 };
    s = seance(ELEVATIONS, s, M, { semaine: 5, avis: 'trop dur' }, {}, ['2-4']);
    s = seance(ELEVATIONS, s, M, { semaine: 6, avis: 'trop dur' }, {}, ['2-4']);
    expect(s.charge).toEqual(h(2000)); // l'ancienne charge, pas 1 kg
    expect(s.phase).toEqual({ nom: 'normal' });
    const d = demarrer(ELEVATIONS, s, M, { series: 3, allegee: false });
    expect(d.series.every((x) => x.charge.type === 'halteres' && x.charge.g === 2000)).toBe(true);
  });
  it("ressenti « dur » pendant la montée : on n'ajoute pas de série", () => {
    let s = seance(ELEVATIONS, e, M, { semaine: 4 });
    s = seance(ELEVATIONS, s, M, { semaine: 5, ressenti: 'dur' }, {}, ['5+']);
    expect(s.phase).toEqual({ nom: 'montee', nouvelle: h(2000), series: 1 });
  });
});

describe('Garde-fous', () => {
  it('une seule hausse de charge par exercice et par semaine', () => {
    const e = calibre(nouvelEtat(CHEST_PRESS, M), { type: 'crans', machine: 'chest-press', cran: 10 }, 12);
    const a = seance(CHEST_PRESS, e, M, { semaine: 5 });
    const b = seance(CHEST_PRESS, { ...a, cible: 12 }, M, { semaine: 5 });
    expect(b.charge).toEqual(a.charge);
    const c = seance(CHEST_PRESS, { ...a, cible: 12 }, M, { semaine: 6 });
    expect(c.charge).toEqual({ type: 'crans', machine: 'chest-press', cran: 12 });
  });
  it('jamais de hausse après un ressenti « dur »', () => {
    const e = calibre(nouvelEtat(CHEST_PRESS, M), { type: 'crans', machine: 'chest-press', cran: 10 }, 12);
    expect(seance(CHEST_PRESS, e, M, { ressenti: 'dur' })).toEqual({ ...e, sansProgres: 1 });
  });
  it('pas de charge plus lourde dans « Mes haltères » : on reste au haut, sans compter de plateau', () => {
    const e = calibre(nouvelEtat(RDL, M), h(16000), 12);
    let s = e;
    for (let i = 0; i < 5; i++) s = seance(RDL, s, M, { semaine: 20 + i, cycle: 2, avis: 'bien' });
    expect(s.charge).toEqual(h(16000));
    expect(s.cible).toBe(12);
    expect(s.plateaux).toBe(0);
  });
});

describe('Séance allégée (semaine 13, semaine légère)', () => {
  it('charges −10 %, mêmes répétitions', () => {
    const e = calibre(nouvelEtat(RDL, M), h(10000), 11);
    const d = demarrer(RDL, e, M, { series: 2, allegee: true });
    expect(d.series.map((s) => [s.charge, s.cible])).toEqual([
      [h(9000), 11],
      [h(9000), 11],
    ]);
  });
  it('plus petite charge ou garde-fou : la charge reste, répétitions −2', () => {
    const e = calibre(nouvelEtat(ELEVATIONS, M), h(2000), 14);
    const d = demarrer(ELEVATIONS, e, M, { series: 2, allegee: true });
    expect(d.series[0]).toMatchObject({ charge: h(2000), cible: 12 });
    const e2 = calibre(nouvelEtat(HIP_THRUST_BARRE, M), { type: 'barre', barre: 'droite', parCote: 0 }, 8);
    expect(demarrer(HIP_THRUST_BARRE, e2, M, { series: 2, allegee: true }).series[0]?.cible).toBe(6);
  });
  it('une séance allégée ne fait pas progresser', () => {
    const e = calibre(nouvelEtat(RDL, M), h(10000), 11);
    const d = faire(RDL, e, M, { series: 2, allegee: true });
    expect(cloturer(RDL, e, M, d, RETOUR_BIEN)).toBe(e);
  });
});

describe('Plateau (cycle 2, anti-stagnation)', () => {
  it('3 séances de suite sans aucun progrès : −10 %, puis on remonte', () => {
    const e = calibre(nouvelEtat(RDL, M), h(10000), 11);
    let s = e;
    for (let i = 0; i < 2; i++) s = seance(RDL, s, M, { cycle: 2, avis: 'bien', ressenti: 'dur', semaine: 15 + i });
    expect(s.charge).toEqual(h(10000));
    s = seance(RDL, s, M, { cycle: 2, avis: 'bien', ressenti: 'dur', semaine: 17 });
    expect(s.charge).toEqual(h(9000));
    expect(s.plateaux).toBe(1);
    expect(s.sansProgres).toBe(0);
  });
  it('pas de plateau au cycle 1', () => {
    let s = calibre(nouvelEtat(RDL, M), h(10000), 11);
    for (let i = 0; i < 4; i++) s = seance(RDL, s, M, { ressenti: 'dur' });
    expect(s.charge).toEqual(h(10000));
    expect(s.plateaux).toBe(0);
  });
});

describe("Tractions à l'élastique", () => {
  const e = nouvelEtat(TRACTIONS, M);
  it('à 3 × 10, élastique plus fin et retour à 6 répétitions', () => {
    let s = e;
    for (let i = 0; i < 4; i++) s = seance(TRACTIONS, s, M, { semaine: 3 + 2 * i });
    expect(s.cible).toBe(10);
    s = seance(TRACTIONS, s, M, { semaine: 11 });
    expect(s.charge).toEqual({ type: 'elastique', niveau: 1 });
    expect(s.cible).toBe(6);
  });
  it("« Je n'ai pas plus fin » : élastique d'avant, au haut, et la question ne revient plus", () => {
    const s = pasPlusFin(TRACTIONS, { ...e, charge: { type: 'elastique', niveau: 1 }, cible: 6 }, true);
    expect(s.charge).toEqual({ type: 'elastique', niveau: 0 });
    expect(s.cible).toBe(10);
    expect(seance(TRACTIONS, s, M, { semaine: 15 }).charge).toEqual({ type: 'elastique', niveau: 0 });
  });
});

describe('Gainages', () => {
  it("+5 s par séance jusqu'au haut de la fourchette", () => {
    let s = nouvelEtat(GAINAGE_LATERAL, M);
    expect(s.cible).toBe(20);
    for (let i = 0; i < 6; i++) s = seance(GAINAGE_LATERAL, s, M, { semaine: i });
    expect(s.cible).toBe(40);
  });
  it('planche lestée : disque de 2,5 kg, puis 5 kg', () => {
    let s = { ...nouvelEtat(PLANCHE_LESTEE, M), cible: 40 };
    s = seance(PLANCHE_LESTEE, s, M, { semaine: 16 });
    expect(s.charge).toEqual({ type: 'liste', g: 5000 });
    expect(s.cible).toBe(20);
  });
});

describe('Réglages modifiés en cours de route', () => {
  it('haltère retiré : la charge descend au poids existant juste en dessous', () => {
    const e = calibre(nouvelEtat(RDL, M), h(3000), 11);
    expect(appliquerMateriel(RDL, e, avecHalteres(M, [1000, 2000, 4000])).charge).toEqual(h(2000));
  });
  it('machine passée à disques : séance test relancée', () => {
    const e = calibre(nouvelEtat(CHEST_PRESS, M), { type: 'crans', machine: 'chest-press', cran: 6 }, 10);
    const a = appliquerMateriel(CHEST_PRESS, e, avecMachine(M, 'chest-press', { type: 'disques', vide: 15000 }));
    expect(a.phase).toEqual({ nom: 'calibrage', prochaine: null });
    expect(a.charge).toEqual({ type: 'disques', machine: 'chest-press', parCote: 0 });
  });
  it("correction libre depuis la fiche de l'exo", () => {
    const e = calibre(nouvelEtat(RDL, M), h(3000), 11);
    expect(corrigerCharge(RDL, e, M, h(6500)).charge).toEqual(h(6000)); // jamais 6,5 kg
  });
});

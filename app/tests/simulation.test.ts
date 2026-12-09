/**
 * Simulation : 12 mois de séances pour chaque exercice type, avec des réponses, des ressentis, des avis et
 * des changements de matériel tirés au hasard (graine fixe, donc toujours la même simulation).
 * Vérifie à chaque série et à chaque fin de séance les règles qui ne doivent jamais être cassées.
 */
import { describe, expect, it } from 'vitest';
import {
  type Charge,
  type EtatExo,
  type Materiel,
  type Reponse,
  type RegleExo,
  appliquerMateriel,
  avecHalteres,
  avecMachine,
  avecPlusPetitDisque,
  cloturer,
  demarrer,
  egales,
  estTermine,
  listeHalteres,
  materielParDefaut,
  mesure,
  nouvelEtat,
  reglageMachine,
  serieCourante,
  suivante,
  texteCharge,
  valider,
} from '../src/moteur';
import { TOUS } from './aides';

function hasard(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vérification indépendante du moteur : la charge existe-t-elle dans le matériel ? */
function estReelle(c: Charge, r: RegleExo, m: Materiel): boolean {
  const eq = r.equipement;
  switch (c.type) {
    case 'halteres':
      return eq.type === 'halteres' && c.nb === eq.nb && listeHalteres(m).includes(c.g);
    case 'barre':
      return eq.type === 'barre' && c.barre === eq.barre && c.parCote >= 0 && c.parCote % m.plusPetitDisque === 0;
    case 'disques':
      return eq.type === 'machine' && reglageMachine(m, c.machine).type === 'disques' && c.parCote >= 0 && c.parCote % m.plusPetitDisque === 0;
    case 'crans':
      return eq.type === 'machine' && reglageMachine(m, c.machine).type === 'crans' && Number.isInteger(c.cran) && c.cran >= 1;
    case 'corps':
      return eq.type === 'corps' && (c.lest === null || listeHalteres(m).includes(c.lest.g));
    case 'elastique':
      return eq.type === 'elastique' && Number.isInteger(c.niveau) && c.niveau >= 0;
    case 'liste':
      return eq.type === 'liste' && eq.valeurs.includes(c.g);
  }
}

function choisir<T>(rnd: () => number, poids: [T, number][]): T {
  const total = poids.reduce((s, [, p]) => s + p, 0);
  let x = rnd() * total;
  for (const [v, p] of poids) {
    x -= p;
    if (x <= 0) return v;
  }
  return (poids[poids.length - 1] as [T, number])[0];
}

interface Bilan {
  series: number;
  hausses: number;
  textes: Set<string>;
}

function simuler(r: RegleExo, graine: number, avecChangements: boolean): Bilan {
  const rnd = hasard(graine);
  let m = materielParDefaut();
  let e: EtatExo = nouvelEtat(r, m);
  const bilan: Bilan = { series: 0, hausses: 0, textes: new Set() };
  const haussesParSemaine = new Map<number, number>();

  for (let semaine = 1; semaine <= 52; semaine++) {
    const cycle: 1 | 2 = semaine <= 13 ? 1 : 2;
    const legere = semaine === 13 || rnd() < 0.05;
    const nbSeances = choisir(rnd, [[1, 6], [2, 3], [0, 1]]);

    // Changements de réglage occasionnels (Réglages ou fiche de l'exo).
    if (avecChangements && rnd() < 0.06) {
      const quoi = choisir(rnd, [['disque', 1], ['haltere', 1], ['machine', 1], ['vide', 1]]);
      if (quoi === 'disque') m = avecPlusPetitDisque(m, choisir(rnd, [[1250, 1], [2500, 1], [5000, 1]]));
      if (quoi === 'haltere') {
        const liste = listeHalteres(m);
        const retire = liste[Math.floor(rnd() * liste.length)];
        m = avecHalteres(m, liste.length > 3 ? liste.filter((x) => x !== retire) : [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000]);
      }
      if (quoi === 'machine' && r.equipement.type === 'machine') {
        const actuel = reglageMachine(m, r.equipement.machine);
        m = avecMachine(m, r.equipement.machine, { type: actuel.type === 'crans' ? 'disques' : 'crans', vide: null });
      }
      if (quoi === 'vide' && r.equipement.type === 'machine') m = avecMachine(m, r.equipement.machine, { type: 'disques', vide: 30000 });
      e = appliquerMateriel(r, e, m);
    }

    for (let k = 0; k < nbSeances; k++) {
      const nbSeries = choisir(rnd, [[2, 2], [3, 5], [4, 2]]);
      let d = demarrer(r, e, m, { series: nbSeries, allegee: legere });
      while (!estTermine(d)) {
        const s = serieCourante(d);
        if (s === null) throw new Error('série manquante');
        // Règle n° 1 : toute charge proposée existe dans le matériel d'Yléna.
        expect(estReelle(s.charge, r, m), `${r.id} S${semaine} : ${JSON.stringify(s.charge)}`).toBe(true);
        // Répétitions : jamais sous 6, jamais au-delà de 5 au-dessus du haut.
        if (r.unite === 'reps') {
          expect(s.cible).toBeGreaterThanOrEqual(6);
          expect(s.cible).toBeLessThanOrEqual(r.haut + 5);
        } else {
          expect(s.cible).toBeGreaterThanOrEqual(r.bas);
          expect(s.cible).toBeLessThanOrEqual(r.haut);
        }
        bilan.textes.add(texteCharge(s.charge, m));
        bilan.series++;
        // Yléna arrête parfois l'exercice en cours (bouton « Passer »).
        if (rnd() < 0.03) break;
        const rep: Reponse | null = s.question ? choisir(rnd, [['5+', 2], ['2-4', 5], ['0-1', 2]]) : null;
        d = valider(d, r, m, rep);
      }
      const ressenti = choisir(rnd, [['facile', 3], ['bien', 5], ['dur', 2]] as const);
      const avis = choisir(rnd, [[null, cycle === 1 ? 4 : 0], ['bien', 5], ['trop facile', 2], ['trop dur', 1]] as const);
      const avant = e;
      e = cloturer(r, e, m, d, { ressenti, avis, semaine, cycle });

      // Une seule hausse de charge par exercice et par semaine.
      if (e.derniereHausse === semaine && avant.derniereHausse !== semaine) {
        bilan.hausses++;
        haussesParSemaine.set(semaine, (haussesParSemaine.get(semaine) ?? 0) + 1);
        expect(haussesParSemaine.get(semaine)).toBe(1);
      }
      const montee = mesure(e.charge, m) > mesure(avant.charge, m);
      if (montee && avant.phase.nom !== 'calibrage') {
        // Jamais de hausse après un ressenti « dur » ou un « trop dur ».
        expect(ressenti).not.toBe('dur');
        expect(avis).not.toBe('trop dur');
        // Jamais plus d'un pas à la fois.
        expect(egales(e.charge, suivante(avant.charge, r.equipement, m) as Charge)).toBe(true);
        // Soit une nouvelle hausse cette semaine, soit la fin d'une montée série par série.
        const finDeMontee = avant.phase.nom === 'montee' && egales(e.charge, avant.phase.nouvelle);
        expect(finDeMontee || e.derniereHausse === semaine).toBe(true);
      }
      // Pendant une montée, le nombre de séries à la nouvelle charge ne grimpe jamais après « dur ».
      if (avant.phase.nom === 'montee' && e.phase.nom === 'montee' && (ressenti === 'dur' || avis === 'trop dur')) {
        expect(e.phase.series).toBe(avant.phase.series);
      }
      expect(estReelle(e.charge, r, m)).toBe(true);
    }
  }
  return bilan;
}

describe('Simulation de 12 mois', () => {
  for (const r of TOUS) {
    it(`${r.id} : charges toujours réelles, une hausse par semaine au plus, jamais après « dur »`, () => {
      let series = 0;
      let hausses = 0;
      for (let graine = 1; graine <= 150; graine++) {
        const b = simuler(r, graine * 7919 + r.id.length, graine % 3 !== 0);
        series += b.series;
        hausses += b.hausses;
        for (const t of b.textes) expect(t).not.toMatch(/NaN|undefined|-/);
      }
      expect(series).toBeGreaterThan(1000);
      if (r.id !== 'gainage-lateral') expect(hausses).toBeGreaterThan(0); // la progression avance bien
    });
  }

  it('avec le matériel par défaut, aucune charge à virgule bizarre (ex. 6,5 kg aux haltères)', () => {
    const textes = new Set<string>();
    for (const r of TOUS.filter((x) => x.equipement.type === 'halteres' || x.equipement.type === 'corps')) for (let graine = 1; graine <= 50; graine++) for (const t of simuler(r, graine, false).textes) textes.add(t);
    for (const t of textes) expect(t).not.toMatch(/(^|× )\d+,5 kg$/); // haltères : toujours des kilos ronds
  });
});

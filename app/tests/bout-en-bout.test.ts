/** 40 semaines réelles simulées. */
import { describe, expect, it } from 'vitest';
import { plafondFessiers } from '../src/moteur/ajustements';
import { type Zone, exercice, regle } from '../src/moteur/bibliotheque';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { appliquerFocus, zonesFocusPossibles } from '../src/moteur/focus';
import { avecHalteres, avecMachine, avecPlusPetitDisque, listeHalteres } from '../src/moteur/materiel';
import { preparer, terminer } from '../src/moteur/preparation';
import { type Reponse, estTermine, serieCourante, valider } from '../src/moteur/progression';
import { changerMateriel } from '../src/moteur/reglages';
import { remplacer } from '../src/moteur/remplacement';
import { ajouterJours } from '../src/moteur/rythme';
import { CHOIX_EN_PLUS, seanceEnPlus } from '../src/moteur/seanceEnPlus';
import { choisirFormule, contexteDeLaSemaine, seancesDeLaSemaine, semaineLegereAProposer, semaineReelle } from '../src/moteur/semaine';
import { estReelle } from './reel';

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

const DEPART = '2027-01-04';

interface Bilan {
  seances: number;
  semaineMax: number;
  calibrages: Map<string, number>;
}

function simuler(graine: number): Bilan {
  const rnd = hasard(graine);
  const pick = <T>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)] as T;
  let app: EtatApp = nouvelleApp(DEPART);
  const bilan: Bilan = { seances: 0, semaineMax: 1, calibrages: new Map() };
  const coupure = new Set([18, 19, 20, 21, 22]);

  for (let w = 0; w < 40; w++) {
    const lundi = ajouterJours(DEPART, w * 7);
    if (coupure.has(w) || rnd() < 0.08) continue; // semaine sans séance

    // Réglages changés de temps en temps (Réglages ou fiche de l'exo).
    if (rnd() < 0.08) {
      const sem = semaineReelle(app, lundi).semaineProgramme;
      const quoi = pick(['disque', 'haltere', 'machine', 'formule']);
      if (quoi === 'disque') app = changerMateriel(app, avecPlusPetitDisque(app.materiel, pick([1250, 2500, 5000] as const)), sem);
      if (quoi === 'haltere') {
        const l = listeHalteres(app.materiel);
        app = changerMateriel(
          app,
          avecHalteres(
            app.materiel,
            l.length > 4 ? l.filter((x) => x !== pick(l)) : [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000],
          ),
          sem,
        );
      }
      if (quoi === 'machine')
        app = changerMateriel(
          app,
          avecMachine(app.materiel, pick(['squat-machine', 'hip-thrust-machine', 'chest-press', 'abduction']), {
            type: pick(['crans', 'disques'] as const),
            vide: null,
          }),
          sem,
        );
      if (quoi === 'formule') app = choisirFormule(app, rnd() < 0.5 ? 3 : 4, ajouterJours(lundi, Math.floor(rnd() * 7)));
    }
    if (rnd() < 0.03) {
      const plan = seancesDeLaSemaine(app, lundi).flatMap((x) => x.blocs.flatMap((b) => b.items.map((i) => i.exo)));
      app = { ...app, indisponibles: [...new Set([...app.indisponibles, pick(plan)])] };
    }

    const ctx = contexteDeLaSemaine(app, lundi);
    if (ctx.semaine === 13 && app.zonesBilan.length === 0)
      app = { ...app, zonesBilan: [pick(['fessiers', 'bras', 'dos', 'epaules', 'abdos', 'pecs'] as Zone[])] };
    const seances = seancesDeLaSemaine(app, lundi);
    const semaine = ctx.semaine;
    bilan.semaineMax = Math.max(bilan.semaineMax, semaine);

    // Contrôles du plan de la semaine.
    for (const x of seances) {
      const ids = x.blocs.flatMap((b) => b.items.map((i) => i.exo));
      expect(new Set(ids).size, `S${semaine} ${x.id} doublon`).toBe(ids.length);
      for (const id of ids) expect(app.indisponibles).not.toContain(id);
      const fessiers = x.blocs
        .flatMap((b) => b.items)
        .filter((i) => exercice(i.exo).zone === 'fessiers')
        .reduce((n, i) => n + i.series, 0);
      expect(fessiers, `S${semaine} ${x.id} plafond`).toBeLessThanOrEqual(plafondFessiers(semaine));
    }

    // Yléna fait 1 à toutes les séances, dans l'ordre qu'elle veut.
    const aFaire = seances
      .filter((x) => !x.facultative || rnd() < 0.4)
      .sort(() => rnd() - 0.5)
      .slice(0, 1 + Math.floor(rnd() * seances.length));
    if (rnd() < 0.1) aFaire.push(seanceEnPlus(app, ajouterJours(lundi, 6), pick(CHOIX_EN_PLUS).choix));
    let j = 0;
    for (const prevue of aFaire) {
      const aujourdhui = ajouterJours(lundi, Math.min(6, j));
      j += 1 + Math.floor(rnd() * 2);
      // Focus du jour de temps en temps.
      let x = prevue;
      if (rnd() < 0.1) {
        const zones = zonesFocusPossibles(app, x, aujourdhui);
        if (zones.length > 0) x = appliquerFocus(app, x, pick(zones), aujourdhui);
      }
      const total = (s: typeof x) => s.blocs.flatMap((b) => b.items).reduce((n, i) => n + i.series, 0);
      expect(total(x), 'le focus garde la durée').toBe(total(prevue));
      let p = preparer(app, x, semaine, aujourdhui);
      // « Remplacer » de temps en temps (machine prise, douleur, matériel absent).
      if (rnd() < 0.1 && p.exos.length > 0) {
        const r = remplacer(app, p, Math.floor(rnd() * p.exos.length), pick(['prise', 'douleur', 'absent'] as const), aujourdhui);
        if (r) {
          app = r.app;
          p = r.preparee;
        }
      }
      const ids = p.exos.map((e) => e.item.exo);
      expect(new Set(ids).size, 'pas de doublon après remplacement').toBe(ids.length);
      const deroulements = p.exos.map((e) => {
        const avant = app.etats[e.item.exo];
        if (e.deroulement.calibrage && (avant === undefined || avant.phase.nom === 'calibrage'))
          bilan.calibrages.set(e.item.exo, (bilan.calibrages.get(e.item.exo) ?? 0) + (e.deroulement.series[0]?.echauffement ? 1 : 0));
        let d = e.deroulement;
        const r = regle(e.item.exo, semaine);
        // Toute charge proposée existe dans le matériel d'Yléna, approche et dropset compris.
        for (const c of [...e.approche, ...(e.dropset ? [e.dropset] : [])])
          expect(estReelle(c, r, app.materiel), `${e.item.exo} ${JSON.stringify(c)}`).toBe(true);
        const passer = rnd() < 0.04;
        while (!estTermine(d)) {
          const s = serieCourante(d);
          if (s === null) break;
          expect(estReelle(s.charge, r, app.materiel), `S${semaine} ${e.item.exo} ${JSON.stringify(s.charge)}`).toBe(true);
          if (r.unite === 'reps') expect(s.cible).toBeGreaterThanOrEqual(6);
          if (passer && d.reponses.length >= 1) break;
          d = valider(d, r, app.materiel, s.question ? pick(['5+', '2-4', '2-4', '0-1'] as Reponse[]) : null);
        }
        return d;
      });
      const avant = app;
      app = terminer(
        app,
        p,
        {
          deroulements,
          ressenti: pick(['facile', 'bien', 'bien', 'dur'] as const),
          enPlus: p.seance.id === 'en-plus',
          avis: p.exos.map(() => pick([null, 'bien', 'bien', 'trop facile', 'trop dur'] as const)),
        },
        aujourdhui,
      );
      bilan.seances++;
      // Séance allégée : aucune charge ne change.
      if (p.seance.allegee)
        for (const e of p.exos)
          if (avant.etats[e.item.exo] && !e.deroulement.calibrage) expect(app.etats[e.item.exo]).toEqual(avant.etats[e.item.exo]);
      // Toutes les charges retenues existent.
      for (const [id, e] of Object.entries(app.etats))
        expect(estReelle(e.charge, regle(id, semaine), app.materiel), `${id} état`).toBe(true);
    }
    if (semaineLegereAProposer(app)) app = { ...app, semainesLegeres: [...app.semainesLegeres, ajouterJours(lundi, 7)] };
  }
  return bilan;
}

describe('Simulation de bout en bout (40 semaines réelles)', () => {
  it('30 parcours au hasard : plan cohérent, charges réelles, séance test une seule fois par exercice', () => {
    let seances = 0;
    for (let g = 1; g <= 30; g++) {
      const b = simuler(g * 104729);
      seances += b.seances;
      expect(b.semaineMax).toBeGreaterThanOrEqual(20); // le programme avance malgré les semaines vides
      for (const [id, n] of b.calibrages) expect(n, `${id} calibré ${n} fois`).toBeLessThanOrEqual(3); // 1, + 1 par changement de type de machine
    }
    expect(seances).toBeGreaterThan(1500);
  });
});

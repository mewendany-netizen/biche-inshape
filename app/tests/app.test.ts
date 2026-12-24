/** Règles reliées : préparer, terminer, critères, formule, « Mon corps ». */
import { describe, expect, it } from 'vitest';
import { regle } from '../src/moteur/bibliotheque';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { type FinDeSeance, type SeancePreparee, preparer, terminer } from '../src/moteur/preparation';
import { estTermine, serieCourante, valider } from '../src/moteur/progression';
import { seriesParMuscle } from '../src/moteur/recap';
import { ajouterJours } from '../src/moteur/rythme';
import { choisirFormule, contexteDeLaSemaine, formuleDeLaSemaine, seancesDeLaSemaine, zonesARattraper } from '../src/moteur/semaine';

const DEPART = '2027-01-04';
const jour = (semaineReelle: number, j = 0) => ajouterJours(DEPART, (semaineReelle - 1) * 7 + j);

/** Fait toute la séance, toujours « 2 à 4 », sauf les exercices listés dans `passer`. */
function faireTout(app: EtatApp, p: SeancePreparee, passer: string[] = []): FinDeSeance {
  return {
    deroulements: p.exos.map((e) => {
      let d = e.deroulement;
      if (passer.includes(e.item.exo)) return d;
      while (!estTermine(d)) {
        const s = serieCourante(d);
        d = valider(d, regle(e.item.exo, p.semaine), app.materiel, s?.question ? '2-4' : null);
      }
      return d;
    }),
    ressenti: 'bien',
    avis: p.exos.map(() => 'bien' as const),
  };
}

function semaineComplete(app: EtatApp, w: number, passer: string[] = []): EtatApp {
  const lundi = jour(w);
  const ctx = contexteDeLaSemaine(app, lundi);
  seancesDeLaSemaine(app, lundi).forEach((x, k) => {
    if (x.facultative) return;
    const d = ajouterJours(lundi, k * 2);
    const p = preparer(app, x, ctx.semaine, d);
    app = terminer(app, p, faireTout(app, p, passer), d);
  });
  return app;
}

describe("L'app entière", () => {
  it('semaine 1 : séance test de chaque exercice, puis progression la semaine suivante', () => {
    let app = nouvelleApp(DEPART);
    const p = preparer(app, seancesDeLaSemaine(app, jour(1))[0]!, 1, jour(1));
    expect(p.exos.every((e) => e.deroulement.calibrage)).toBe(true);
    expect(p.exos.every((e) => e.approche.length === 0)).toBe(true); // la série « Test » remplace l'approche
    app = semaineComplete(app, 1);
    expect(app.etats['rdl-halteres']?.phase).toEqual({ nom: 'normal' });
    expect(contexteDeLaSemaine(app, jour(2)).semaine).toBe(2);
    const p2 = preparer(app, seancesDeLaSemaine(app, jour(2))[0]!, 2, jour(2));
    const rdl = p2.exos.find((e) => e.item.exo === 'rdl-halteres')!;
    expect(rdl.deroulement.calibrage).toBe(false);
    expect(rdl.approche.length).toBeGreaterThan(0);
  });

  it('changement de formule : effectif le lundi suivant, charges gardées, jamais de nouvelle séance test', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 15; w++) app = semaineComplete(app, w);
    expect(contexteDeLaSemaine(app, jour(16)).semaine).toBe(16);
    expect(seancesDeLaSemaine(app, jour(16)).length).toBe(5); // 4 + bonus par défaut
    const rowing = app.etats['rowing-haltere-un-bras'];
    app = choisirFormule(app, 3, jour(16, 2)); // demandé un mercredi
    expect(formuleDeLaSemaine(app, jour(16))).toBe(4); // la semaine en cours reste telle quelle
    expect(formuleDeLaSemaine(app, jour(17))).toBe(3);
    expect(seancesDeLaSemaine(app, jour(17)).map((x) => x.id)).toEqual(['fessiers-a', 'haut-du-corps', 'fessiers-b']);
    const p = preparer(app, seancesDeLaSemaine(app, jour(17))[2]!, 17, jour(17, 4));
    const r = p.exos.find((e) => e.item.exo === 'rowing-haltere-un-bras')!;
    expect(r.deroulement.calibrage).toBe(false);
    expect(r.deroulement.series[0]?.charge).toEqual(rowing?.charge);
  });

  it('exercice absent depuis 3 semaines ou plus : première séance de retour sans augmentation', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 3; w++) app = semaineComplete(app, w);
    // 3 semaines sans séance
    const p = preparer(app, seancesDeLaSemaine(app, jour(7))[0]!, contexteDeLaSemaine(app, jour(7)).semaine, jour(7));
    // le leg extension arrive en semaine 4 : jamais fait, donc pas un retour
    const dejaFaits = p.exos.filter((e) => app.etats[e.item.exo] !== undefined);
    expect(dejaFaits.length).toBe(p.exos.length - 1);
    expect(dejaFaits.every((e) => e.sansAugmentation)).toBe(true);
    const avant = app.etats['rdl-halteres'];
    app = terminer(app, p, faireTout(app, p), jour(7));
    expect(app.etats['rdl-halteres']).toEqual(avant);
  });

  it('4 semaines vides ou plus : semaine de reprise allégée, qui ne compte pas', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 3; w++) app = semaineComplete(app, w);
    const ctx = contexteDeLaSemaine(app, jour(8)); // semaines réelles 4 à 7 vides
    expect(ctx.allegee).toBe(true);
    expect(ctx.semaine).toBe(4);
    app = semaineComplete(app, 8);
    expect(contexteDeLaSemaine(app, jour(9)).semaine).toBe(4);
    expect(contexteDeLaSemaine(app, jour(9)).allegee).toBe(false);
  });

  it('récap : un exercice passé fait gagner +1 série à sa zone la semaine suivante', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 4; w++) app = semaineComplete(app, w);
    app = semaineComplete(app, 5, ['oiseau-machine']); // dos (arrière d'épaule) : séries prévues non faites
    expect(zonesARattraper(app, jour(5))).toEqual(['dos']);
    const ctx = contexteDeLaSemaine(app, jour(6));
    expect(ctx.zonesRecap).toEqual(['dos']);
    const hc = seancesDeLaSemaine(app, jour(6)).find((x) => x.id === 'haut-du-corps')!;
    expect(hc.blocs[0]?.items[0]?.series).toBe(5); // tirage ou tractions : 4 → 5
  });

  it('versions lestées : jamais au poids du corps', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 14; w++) app = semaineComplete(app, w);
    const fa = seancesDeLaSemaine(app, jour(15)).find((x) => x.id === 'fessiers-a')!;
    const p = preparer(app, fa, 15, jour(15, 1));
    const stepUp = p.exos.find((e) => e.item.exo === 'step-up-banc-bas')!;
    expect(stepUp.item.illustration).toBe('step-up-leste');
    const c = stepUp.deroulement.series[0]?.charge;
    expect(c?.type === 'corps' && c.lest !== null).toBe(true);
  });
});

describe('Mon corps', () => {
  it('une série compte 1 pour chaque muscle principal', async () => {
    let app = nouvelleApp(DEPART);
    app = semaineComplete(app, 1);
    const m = seriesParMuscle(app, jour(1), jour(1, 6));
    // Semaine 1 : fessiers 8 (RDL, hip thrust machine, step-up, abduction), ischios 2 (RDL), quadriceps 2 (step-up)
    expect([m.fessiers, m.ischios, m.quadriceps, m.biceps, m.triceps, m.dos, m.arriereEpaule, m.pecs, m.epaules, m.abdos]).toEqual([
      8, 2, 2, 3, 3, 4, 2, 2, 2, 2,
    ]);
  });
});

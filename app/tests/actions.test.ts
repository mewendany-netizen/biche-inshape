/** Règles des boutons : séance en plus, focus, remplacer, matériel, réglages, séance manquée, notes. */
import { describe, expect, it } from 'vitest';
import { plafondFessiers } from '../src/moteur/ajustements';
import { exercice, regle } from '../src/moteur/bibliotheque';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { appliquerFocus, zonesFocusPossibles } from '../src/moteur/focus';
import { avecPlusPetitDisque } from '../src/moteur/materiel';
import { ajouterNote, ajouterPoids, modifierNote } from '../src/moteur/notes';
import { biche, deciderSeanceManquee, planDeLaSemaine, seanceManquee } from '../src/moteur/plan';
import { type FinDeSeance, type SeancePreparee, preparer, terminer } from '../src/moteur/preparation';
import { estTermine, serieCourante, valider } from '../src/moteur/progression';
import { changerJoursDeSalle, corrigerChargeExo, jeNaiPasCeDisque } from '../src/moteur/reglages';
import { elleExisteFinalement, ouvrirRemplacer, proposerPasDisponible, remplacer } from '../src/moteur/remplacement';
import { ajouterJours, chronologie } from '../src/moteur/rythme';
import { seanceEnPlus } from '../src/moteur/seanceEnPlus';
import {
  accepterSemaineLegere,
  bilanAProposer,
  contexteDeLaSemaine,
  programmeFini,
  repondreBilan,
  seancesDeLaSemaine,
} from '../src/moteur/semaine';

const DEPART = '2027-01-04';
const jour = (semaineReelle: number, j = 0) => ajouterJours(DEPART, (semaineReelle - 1) * 7 + j);

function faireTout(app: EtatApp, p: SeancePreparee): FinDeSeance {
  return {
    deroulements: p.exos.map((e) => {
      let d = e.deroulement;
      while (!estTermine(d)) d = valider(d, regle(e.item.exo, p.semaine), app.materiel, serieCourante(d)?.question ? '2-4' : null);
      return d;
    }),
    ressenti: 'bien',
    avis: p.exos.map(() => 'bien' as const),
  };
}

function semaineComplete(app: EtatApp, w: number): EtatApp {
  for (const pl of planDeLaSemaine(app, jour(w))) {
    if (pl.seance.facultative || pl.date === null) continue;
    const p = preparer(app, pl.seance, contexteDeLaSemaine(app, pl.date).semaine, pl.date);
    app = terminer(app, p, faireTout(app, p), pl.date);
  }
  return app;
}

const ids = (x: { blocs: { items: { exo: string }[] }[] }) => x.blocs.flatMap((b) => b.items.map((i) => i.exo));
const series = (x: { blocs: { items: { series: number }[] }[] }) => x.blocs.flatMap((b) => b.items).reduce((n, i) => n + i.series, 0);

describe('Séance en plus', () => {
  it('fessiers : les exercices fessiers de la semaine, dans la limite du plafond', () => {
    const app = semaineComplete(nouvelleApp(DEPART), 1);
    const s = seanceEnPlus(app, jour(2, 3), 'fessiers');
    expect(s.id).toBe('en-plus');
    expect(s.echauffement).toBe('fessiers');
    expect(ids(s).every((id) => exercice(id).zone === 'fessiers')).toBe(true);
    expect(series(s)).toBeLessThanOrEqual(plafondFessiers(2));
    expect(series(s)).toBeGreaterThan(0);
    expect(new Set(ids(s)).size).toBe(ids(s).length);
  });
  it('haut du corps : dos, pecs, épaules, bras, abdos, 26 séries au plus', () => {
    for (const w of [1, 5, 10, 16]) {
      let app = nouvelleApp(DEPART);
      for (let k = 1; k < w; k++) app = semaineComplete(app, k);
      const s = seanceEnPlus(app, jour(w, 3), 'haut-du-corps');
      expect(
        ids(s).every((id) => exercice(id).zone !== 'fessiers'),
        `S${w}`,
      ).toBe(true);
      expect(series(s)).toBeLessThanOrEqual(26);
      expect(series(s)).toBeGreaterThan(10);
    }
  });
  it('elle compte comme séance de la semaine (la biche grandit)', () => {
    let app = nouvelleApp(DEPART);
    const s = seanceEnPlus(app, jour(1, 2), 'bras');
    const p = preparer(app, s, 1, jour(1, 2));
    app = terminer(app, p, { ...faireTout(app, p), enPlus: true }, jour(1, 2));
    expect(
      chronologie(
        DEPART,
        app.journal.map((j) => j.date),
        jour(2),
      )[0]?.statut,
    ).toBe('comptee');
    expect(biche(app, jour(1, 6)).palier).toBe(2);
  });
});

describe('Focus du jour', () => {
  it('séance fessiers + focus fessiers : +1 série fessiers, 1 série de moins ailleurs, même durée', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 4; w++) app = semaineComplete(app, w);
    const fa = seancesDeLaSemaine(app, jour(5)).find((x) => x.id === 'fessiers-a')!;
    const f = appliquerFocus(app, fa, 'fessiers', jour(5));
    expect(series(f)).toBe(series(fa));
    expect(f.ajustements.some((a) => a.startsWith('Focus du jour'))).toBe(true);
  });
  it('séance Haut du corps + focus fessiers : 1 ou 2 exercices remplacés par des exercices fessiers', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 4; w++) app = semaineComplete(app, w);
    const hc = seancesDeLaSemaine(app, jour(5)).find((x) => x.id === 'haut-du-corps')!;
    const f = appliquerFocus(app, hc, 'fessiers', jour(5, 2));
    const ajoutes = ids(f).filter((id) => exercice(id).zone === 'fessiers');
    expect(ajoutes.length).toBeGreaterThanOrEqual(1);
    expect(ajoutes.length).toBeLessThanOrEqual(2);
    expect(series(f)).toBe(series(hc));
  });
  it("règles de repos respectées : pas de fessiers ajoutés le lendemain d'une séance fessiers", () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 4; w++) app = semaineComplete(app, w);
    const fa = seancesDeLaSemaine(app, jour(5)).find((x) => x.id === 'fessiers-a')!;
    const p = preparer(app, fa, 5, jour(5));
    app = terminer(app, p, faireTout(app, p), jour(5));
    const hc = seancesDeLaSemaine(app, jour(5, 1)).find((x) => x.id === 'haut-du-corps')!;
    expect(zonesFocusPossibles(app, hc, jour(5, 1))).not.toContain('fessiers');
    expect(zonesFocusPossibles(app, hc, jour(5, 2))).toContain('fessiers'); // mercredi : rien la veille ni le lendemain
    expect(zonesFocusPossibles(app, hc, jour(5, 3))).not.toContain('fessiers'); // jeudi : Fessiers B prévue vendredi
  });
});

describe('Remplacer', () => {
  it('élastiques oubliés : le tirage vertical, mêmes séries, sa propre charge', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 2; w++) app = semaineComplete(app, w);
    const hc = seancesDeLaSemaine(app, jour(3)).find((x) => x.id === 'haut-du-corps')!;
    const p = preparer(app, hc, 3, jour(3, 2));
    const k = p.exos.findIndex((e) => e.item.exo === 'tractions-elastique');
    const r = remplacer(app, p, k, 'prise', jour(3, 2))!;
    expect(r.preparee.exos[k]?.item.exo).toBe('tirage-vertical');
    expect(r.preparee.exos[k]?.item.series).toBe(p.exos[k]?.item.series);
    expect(r.preparee.exos[k]?.deroulement.series[0]?.charge).toEqual(app.etats['tirage-vertical']?.charge);
    expect(r.app.indisponibles).toEqual([]);
  });
  it('douleur au coude : remplaçant à la poulie', () => {
    let app = nouvelleApp(DEPART);
    app = semaineComplete(app, 1);
    const hc = seancesDeLaSemaine(app, jour(2)).find((x) => x.id === 'haut-du-corps')!;
    const p = preparer(app, hc, 2, jour(2, 2));
    const k = p.exos.findIndex((e) => e.item.exo === 'curl-incline-halteres');
    const r = remplacer(app, p, k, 'douleur', jour(2, 2))!;
    const eq = exercice(r.preparee.exos[k]!.item.exo).equipement;
    expect(eq.type === 'machine' && eq.machine === 'poulie').toBe(true);
  });
  it('« Pas disponible dans ma salle » : 3 premières fois dans « Remplacer », puis plus jamais proposé, réversible', () => {
    let app = nouvelleApp(DEPART);
    expect(proposerPasDisponible(app, 'oiseau-machine')).toBe(true);
    for (let k = 0; k < 3; k++) app = ouvrirRemplacer(app, 'oiseau-machine');
    expect(proposerPasDisponible(app, 'oiseau-machine')).toBe(false);
    const hc = seancesDeLaSemaine(app, jour(1)).find((x) => x.id === 'haut-du-corps')!;
    const p = preparer(app, hc, 1, jour(1, 4));
    const r = remplacer(
      app,
      p,
      p.exos.findIndex((e) => e.item.exo === 'oiseau-machine'),
      'absent',
      jour(1, 4),
    )!;
    expect(r.app.indisponibles).toEqual(['oiseau-machine']);
    expect(seancesDeLaSemaine(r.app, jour(2)).flatMap(ids)).not.toContain('oiseau-machine');
    expect(seancesDeLaSemaine(elleExisteFinalement(r.app, 'oiseau-machine'), jour(2)).flatMap(ids)).toContain('oiseau-machine');
  });
  it('un exercice déjà commencé ne se remplace plus', () => {
    const app = nouvelleApp(DEPART);
    const p = preparer(app, seancesDeLaSemaine(app, jour(1))[0]!, 1, jour(1));
    const d = valider(p.exos[0]!.deroulement, regle(p.exos[0]!.item.exo, 1), app.materiel, '2-4');
    expect(remplacer(app, { ...p, exos: [{ ...p.exos[0]!, deroulement: d }, ...p.exos.slice(1)] }, 0, 'prise', jour(1))).toBeNull();
  });
});

describe('Semaine, séance manquée, réglages', () => {
  it('séance manquée : décalage proposé au prochain jour libre qui respecte les règles, sinon sautée', () => {
    const app = nouvelleApp(DEPART);
    // Semaine 1 : Fessiers A lundi, Haut du corps vendredi. Lundi manqué, on est mardi.
    const m = seanceManquee(app, jour(1, 1))!;
    expect(m.seance.id).toBe('fessiers-a');
    expect(m.propose).toBe(jour(1, 1));
    const oui = deciderSeanceManquee(app, jour(1, 1), 'fessiers-a', m.propose);
    expect(planDeLaSemaine(oui, jour(1, 1)).find((p) => p.seance.id === 'fessiers-a')?.statut).toBe('aujourdhui');
    const non = deciderSeanceManquee(app, jour(1, 1), 'fessiers-a', null);
    expect(planDeLaSemaine(non, jour(1, 1)).find((p) => p.seance.id === 'fessiers-a')?.statut).toBe('sautee');
    expect(seanceManquee(non, jour(1, 1))).toBeNull();
  });
  it('jours de salle changés : séances replacées', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 2; w++) app = semaineComplete(app, w);
    app = changerJoursDeSalle(app, [1, 3, 5]);
    const plan = planDeLaSemaine(app, jour(3));
    expect(plan.map((p) => p.date)).toEqual([jour(3, 1), jour(3, 3), jour(3, 5)]);
  });
  it("« Je n'ai pas ce disque » : 1,25 → 2,5 kg, charges arrondies en dessous", () => {
    let app = nouvelleApp(DEPART, avecPlusPetitDisque(nouvelleApp(DEPART).materiel, 1250));
    app = corrigerChargeExo(app, 'hip-thrust-barre', { type: 'barre', barre: 'droite', parCote: 1250 }, jour(1));
    app = jeNaiPasCeDisque(app, jour(1));
    expect(app.materiel.plusPetitDisque).toBe(2500);
    expect(app.etats['hip-thrust-barre']?.charge).toEqual({ type: 'barre', barre: 'droite', parCote: 0 });
  });
  it('questionnaire de la semaine 13 : 1 ou 2 zones, puis il ne revient plus', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 12; w++) app = semaineComplete(app, w);
    expect(bilanAProposer(app, jour(13))).toBe(true);
    app = repondreBilan(app, ['bras', 'dos', 'abdos']);
    expect(app.zonesBilan).toEqual(['bras', 'dos']);
    expect(bilanAProposer(app, jour(13))).toBe(false);
  });
  it('semaine légère acceptée : la semaine suivante est allégée et compte', () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 3; w++) app = semaineComplete(app, w);
    app = accepterSemaineLegere(app, jour(3, 6));
    const ctx = contexteDeLaSemaine(app, jour(4));
    expect(ctx.allegee).toBe(true);
    expect(seancesDeLaSemaine(app, jour(4))[0]?.ajustements.some((a) => a.startsWith('Semaine légère'))).toBe(true);
    app = semaineComplete(app, 4);
    expect(contexteDeLaSemaine(app, jour(5)).semaine).toBe(5);
  });
  it('biche éveillée les jours de séance prévue ou faite, endormie sinon', () => {
    const app = nouvelleApp(DEPART);
    expect(biche(app, jour(1, 0)).eveillee).toBe(true);
    expect(biche(app, jour(1, 1)).eveillee).toBe(false);
  });
  it("fin du programme : plus de séance du programme, l'historique reste", () => {
    let app = nouvelleApp(DEPART);
    for (let w = 1; w <= 25; w++) app = semaineComplete(app, w);
    expect(programmeFini(app, jour(26))).toBe(true);
    expect(seancesDeLaSemaine(app, jour(26))).toEqual([]);
    expect(app.journal.length).toBeGreaterThan(70);
    expect(seanceEnPlus(app, jour(26), 'fessiers').blocs.length).toBeGreaterThan(0);
  });
});

describe('Notes', () => {
  it('poids et notes libres', () => {
    let app = nouvelleApp(DEPART);
    app = ajouterPoids(app, jour(1), 60200);
    app = ajouterPoids(app, jour(2), 60400);
    app = ajouterPoids(app, jour(1), 60100);
    expect(app.poids).toEqual([
      { date: jour(1), g: 60100 },
      { date: jour(2), g: 60400 },
    ]);
    app = ajouterNote(app, jour(1), ' Machine à tirage n° 4 ');
    app = ajouterNote(app, jour(2), 'Hip thrust : coussin plus haut');
    expect(app.notes.map((n) => n.texte)).toEqual(['Hip thrust : coussin plus haut', 'Machine à tirage n° 4']);
    app = modifierNote(app, 1, '');
    expect(app.notes.length).toBe(1);
  });
});

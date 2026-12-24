/** Leg extension, mollets et leg curl, de temps en temps (décision du 24/12) : ils s'ajoutent, et rien d'autre ne bouge. */
import { describe, expect, it } from 'vitest';
import { remplacant } from '../src/moteur/ajustements';
import { type Zone, PRIORITE_ZONES, exercice, regle, reposDe } from '../src/moteur/bibliotheque';
import { mesure } from '../src/moteur/charges';
import { dureeEstimee } from '../src/moteur/duree';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { zonesFocusPossibles, appliquerFocus } from '../src/moteur/focus';
import { avecMachine, materielParDefaut } from '../src/moteur/materiel';
import { preparer } from '../src/moteur/preparation';
import { changerMateriel, corrigerChargeExo } from '../src/moteur/reglages';
import { planDeLaSemaine } from '../src/moteur/plan';
import { semaineType } from '../src/moteur/programme';
import { type EtatExo, cloturer, demarrer, estTermine, nouvelEtat, serieCourante, valider } from '../src/moteur/progression';
import { musclesTravailles, recapDeLaSemaine } from '../src/moteur/recap';
import { type DateISO, ajouterJours } from '../src/moteur/rythme';
import { CHOIX_EN_PLUS, seanceEnPlus } from '../src/moteur/seanceEnPlus';
import { type ContexteSemaine, type Seance, contexteSemaine } from '../src/moteur/seances';
import { seancesDeLaSemaine, zonesARattraper } from '../src/moteur/semaine';
import { texteCharge, texteProchaineHausse } from '../src/moteur/textesCharges';
import { GRIS_ENTRETIEN, couleursDuJour, couleursDuRecap } from '../src/ui/couleurs';
import { labelRecap } from '../src/ui/textes';
import { PROFILS, parcourir } from './audit-charges';
import { faire, fairePlan } from './scenarios';

const JAMBES = ['leg-extension', 'mollets-machine', 'leg-curl'];
const D = '2027-01-04';
const jour = (w: number, j = 0): DateISO => ajouterJours(D, (w - 1) * 7 + j);
const ids = (x: Seance) => x.blocs.flatMap((b) => b.items.map((i) => i.exo));
const sansJambes = (x: Seance): Seance => ({ ...x, blocs: x.blocs.filter((b) => !b.items.some((i) => JAMBES.includes(i.exo))) });
/** Une app où ces 3 exercices n'ont jamais existé. */
const sans = <T extends { indisponibles: string[] }>(a: T): T => ({ ...a, indisponibles: [...a.indisponibles, ...JAMBES] });
/** Les séances sans la phrase « retiré : pas disponible » qui vient de `sans`. */
const nettes = (l: Seance[]) =>
  l.map((x) => ({ ...x, ajustements: x.ajustements.filter((t) => !JAMBES.some((id) => t.startsWith(`${exercice(id).nom} retiré`))) }));

describe('Leg extension, mollets et leg curl : de temps en temps', () => {
  it('une semaine le leg extension, la suivante les mollets, la troisième le leg curl, jamais deux ; jamais au début ni en semaines 12-13', () => {
    for (const formule of [3, 4] as const) {
      const ou = (exo: string) =>
        Array.from({ length: 25 }, (_, k) => k + 1).flatMap((w) =>
          semaineType(contexteSemaine(w, { formule }))
            .filter((x) => ids(x).includes(exo))
            .map((x) => `${w} ${x.id}`),
        );
      expect(ou('leg-extension')).toEqual([4, 7, 10, 16, 19, 22, 25].map((w) => `${w} fessiers-a`));
      expect(ou('mollets-machine')).toEqual([5, 8, 11, 14, 17, 20, 23].map((w) => `${w} fessiers-b`));
      expect(ou('leg-curl')).toEqual([6, 9, 15, 18, 21, 24].map((w) => `${w} fessiers-b`));
    }
  });

  it('2 séries, en tout dernier ; le reste de la semaine est identique, dans tous les cas', () => {
    const cas: Partial<ContexteSemaine>[] = [
      {},
      { formule: 3 },
      { allegee: true },
      { zonesRecap: ['fessiers', 'bras', 'dos'] },
      ...PRIORITE_ZONES.map((z) => ({ zonesBilan: [z] })),
      { indisponibles: ['hip-thrust-barre', 'squat-machine', 'pendule'] },
    ];
    for (const c of cas)
      for (let w = 1; w <= 25; w++) {
        const ctx = contexteSemaine(w, c);
        const avec = semaineType(ctx);
        expect(avec.map(sansJambes), `S${w} ${JSON.stringify(c)}`).toEqual(nettes(semaineType(sans(ctx))));
        for (const x of avec)
          x.blocs.forEach((b, k) => {
            if (!b.items.some((i) => JAMBES.includes(i.exo))) return;
            expect(k).toBe(x.blocs.length - 1);
            expect(b.items.map((i) => i.series)).toEqual([c.allegee ? 1 : 2]);
          });
      }
  });

  it('25 semaines vécues : mêmes jours, mêmes charges, mêmes focus et mêmes séances en plus que sans eux', () => {
    let a = nouvelleApp(D);
    let b = sans(nouvelleApp(D));
    for (let w = 1; w <= 25; w++) {
      const jours = (x: typeof a) => planDeLaSemaine(x, jour(w)).map((p) => [p.seance.id, p.date, p.statut]);
      expect(jours(a), `S${w}`).toEqual(jours(b));
      for (const { choix } of CHOIX_EN_PLUS) expect(seanceEnPlus(a, jour(w), choix)).toEqual(seanceEnPlus(b, jour(w), choix));
      const sa = seancesDeLaSemaine(a, jour(w));
      const sb = nettes(seancesDeLaSemaine(b, jour(w)));
      sa.forEach((x, k) => {
        const y = sb[k] as Seance;
        expect(zonesFocusPossibles(a, x, jour(w))).toEqual(zonesFocusPossibles(b, y, jour(w)));
        for (const z of PRIORITE_ZONES)
          expect(sansJambes(appliquerFocus(a, x, z, jour(w))), `S${w} ${x.id} ${z}`).toEqual(appliquerFocus(b, y, z, jour(w)));
      });
      a = fairePlan(a, jour(w), jour(w, 6));
      b = fairePlan(b, jour(w), jour(w, 6));
      const autres = Object.fromEntries(Object.entries(a.etats).filter(([id]) => !JAMBES.includes(id)));
      expect(autres, `S${w}`).toEqual(b.etats);
    }
    // et eux progressent quand même : le rythme de 3 semaines n'est pas pris pour une absence
    for (const id of JAMBES) {
      const e = a.etats[id]!;
      const r = regle(id, 25);
      expect(mesure(e.charge, a.materiel) > mesure(nouvelEtat(r, a.materiel).charge, a.materiel) || e.cible > r.bas, id).toBe(true);
    }
  });

  it('passés : aucune série de rattrapage la semaine suivante', () => {
    let app = nouvelleApp(D);
    for (let w = 1; w <= 3; w++) app = fairePlan(app, jour(w), jour(w, 6));
    const fa = seancesDeLaSemaine(app, jour(4)).find((x) => x.id === 'fessiers-a')!;
    app = faire(app, jour(4), fa);
    const j = app.journal[app.journal.length - 1]!;
    j.exos = j.exos.map((x) => (JAMBES.includes(x.exo) ? { ...x, faites: 0, series: [] } : x));
    expect(j.exos.some((x) => x.faites === 0)).toBe(true);
    expect(zonesARattraper(app, jour(4))).toEqual([]);
  });
});

describe('Leg extension, mollets et leg curl : fiche', () => {
  it('leg extension 8 à 12, leg curl 10 à 15, 1 min 30 ; mollets 15 à 20, 1 min (petit muscle)', () => {
    const l = JAMBES.map((id) => [exercice(id).bas, exercice(id).haut, reposDe(id), exercice(id).zone]);
    expect(l).toEqual([
      [8, 12, 90, 'jambes'],
      [15, 20, 60, 'jambes'],
      [10, 15, 90, 'jambes'],
    ]);
  });
  it('séance test au plus léger ; mollets à disques, réglable en crans', () => {
    const m = materielParDefaut();
    const texte = (id: string, x = m) => texteCharge(nouvelEtat(regle(id, 5), x).charge, x);
    expect(JAMBES.map((id) => nouvelEtat(regle(id, 5), m).phase.nom)).toEqual(['calibrage', 'calibrage', 'calibrage']);
    expect(JAMBES.map((id) => texte(id))).toEqual(['Cran 1', 'Machine à vide', 'Cran 1']);
    expect(texte('mollets-machine', avecMachine(m, 'mollets', { type: 'crans', vide: null }))).toBe('Cran 1');
  });
  it('machine prise ou absente : jamais remplacé par un exercice de fessiers', () => {
    for (const id of JAMBES) expect(remplacant(id, 5, new Set(), new Set())).toBeNull();
  });
  it('durée : 5 min de plus ces jours-là, et pas les autres', () => {
    const duree = (w: number, id: string) =>
      dureeEstimee(
        semaineType(contexteSemaine(w)).find((x) => x.id === id)!,
        w,
        4,
      );
    expect([3, 4, 5].map((w) => duree(w, 'fessiers-a'))).toEqual([45, 50, 45]);
    expect([4, 5, 6, 7].map((w) => duree(w, 'fessiers-b'))).toEqual([45, 50, 50, 45]);
    expect([12, 13].map((w) => duree(w, 'fessiers-b'))).toEqual([65, 40]);
    expect([10, 11].map((w) => duree(w, 'fessiers-a'))).toEqual([70, 65]);
  });
  it('silhouette : mollets colorés seulement quand ils sont travaillés', () => {
    expect(musclesTravailles(['mollets-machine'])).toEqual(['mollets']);
    expect(couleursDuJour(['fessiers']).mollets).toBe(GRIS_ENTRETIEN);
    expect(couleursDuJour(['mollets']).mollets).not.toBe(GRIS_ENTRETIEN);
    let app = nouvelleApp(D);
    for (let w = 1; w <= 4; w++) app = fairePlan(app, jour(w), jour(w, 6));
    const s4 = recapDeLaSemaine(app, jour(4, 6));
    expect(couleursDuRecap(s4).mollets).toBe(GRIS_ENTRETIEN);
    expect(labelRecap(s4, 'dos')).not.toContain('mollets');
    app = fairePlan(app, jour(5), jour(5, 6));
    const s5 = recapDeLaSemaine(app, jour(5, 6));
    expect(couleursDuRecap(s5).mollets).not.toBe(GRIS_ENTRETIEN);
    expect(labelRecap(s5, 'dos')).toContain('mollets');
  });
  it('leg curl : l’arrière des cuisses travaille 5 séries ces semaines-là, 2 jours différents, au lieu de 3 en 1 jour', () => {
    const ischios = (w: number) =>
      semaineType(contexteSemaine(w))
        .map((x) => x.blocs.flatMap((b) => b.items).reduce((n, i) => n + (exercice(i.exo).muscles.includes('ischios') ? i.series : 0), 0))
        .filter((n) => n > 0);
    expect(ischios(5)).toEqual([3]);
    expect(ischios(6)).toEqual([3, 2]);
    expect(ischios(9)).toEqual([3, 2]);
  });
  it('la zone « jambes » ne se choisit ni au bilan ni au focus', () => {
    expect((PRIORITE_ZONES as Zone[]).includes('jambes')).toBe(false);
  });
});

describe('Leg extension : jamais plus de 12 répétitions (demande du 24/12)', () => {
  it('chez tout le monde, quel que soit le ressenti : à 12, c’est le poids qui monte', () => {
    let monte = 0;
    for (const profil of PROFILS)
      for (let graine = 1; graine <= 5; graine++) {
        const l = parcourir(profil, graine).passages.get('leg-extension') ?? [];
        for (const p of l) for (const s of p.series) expect(s.cible, `${profil.nom} ${graine}`).toBeLessThanOrEqual(12);
        const crans = l.flatMap((p) => p.series.map((s) => (s.charge.type === 'crans' ? s.charge.cran : 0)));
        if (Math.max(...crans) > (crans[0] ?? 0)) monte++;
      }
    expect(monte).toBeGreaterThan(0);
  }, 120_000);
  it('petit, moyen ou gros pas : charge plus lourde après 12, et l’écran l’annonce', () => {
    const m = materielParDefaut();
    const r = regle('leg-extension', 4);
    for (const cran of [2, 5, 12]) {
      let e: EtatExo = {
        ...nouvelEtat(r, m),
        charge: { type: 'crans', machine: 'leg-extension', cran },
        cible: 12,
        phase: { nom: 'normal' },
      };
      expect(texteProchaineHausse(r, e, m)).toContain('après 12 répétitions');
      for (let w = 4; w < 40; w += 3) {
        let d = demarrer(r, e, m, { series: 2, allegee: false });
        while (!estTermine(d)) {
          expect(serieCourante(d)!.cible).toBeLessThanOrEqual(12);
          d = valider(d, r, m, serieCourante(d)!.question ? (w % 2 ? '0-1' : '2-4') : null); // des montées ratées aussi
        }
        e = cloturer(r, e, m, d, { ressenti: 'bien', avis: 'bien', semaine: w, cycle: 1 });
      }
      if (cran > 2)
        expect(mesure(e.charge, m), `cran ${cran}`).toBeGreaterThan(mesure({ type: 'crans', machine: 'leg-extension', cran }, m));
    }
  });
});

describe('Leg curl : cas limites (24/12)', () => {
  const fb = (app: EtatApp, w: number) => seancesDeLaSemaine(app, jour(w)).find((x) => x.id === 'fessiers-b')!;
  const vecu = (w: number, app = nouvelleApp(D)) => {
    let a = app;
    for (let k = 1; k <= w; k++) a = fairePlan(a, jour(k), jour(k, 6));
    return a;
  };
  it('une charge réglée à la main avec l’ancienne version est reprise telle quelle, sans séance test', () => {
    let app = corrigerChargeExo(vecu(5), 'leg-curl', { type: 'crans', machine: 'leg-curl', cran: 4 }, jour(5));
    app = fairePlan(app, jour(6), jour(6, 3));
    const x = preparer(app, fb(app, 6), 6, jour(6, 4)).exos.at(-1)!;
    expect(x.item.exo).toBe('leg-curl');
    expect(x.deroulement.calibrage).toBe(false);
    expect(x.deroulement.series.map((s) => [s.charge, s.cible])).toEqual([
      [{ type: 'crans', machine: 'leg-curl', cran: 4 }, 10],
      [{ type: 'crans', machine: 'leg-curl', cran: 4 }, 10],
    ]);
  });
  it('déjà « Pas disponible » : jamais proposé, et la séance garde sa durée', () => {
    const app = { ...vecu(5), indisponibles: ['leg-curl'] };
    expect(ids(fb(app, 6))).not.toContain('leg-curl');
    expect(dureeEstimee(fb(app, 6), 6, 4)).toBe(45);
  });
  it('d’une série à l’autre, la charge ne monte jamais de plus d’un cran', () => {
    for (const profil of PROFILS)
      for (const p of parcourir(profil, 7).passages.get('leg-curl') ?? []) {
        const crans = p.series.map((s) => (s.charge.type === 'crans' ? s.charge.cran : 0));
        for (let k = 1; k < crans.length; k++) expect((crans[k] as number) - (crans[k - 1] as number)).toBeLessThanOrEqual(1);
      }
  }, 60_000);
  it('machine déclarée à disques : séance test relancée, au plus léger', () => {
    const app = vecu(6);
    expect(app.etats['leg-curl']).toBeDefined();
    const m = avecMachine(app.materiel, 'leg-curl', { type: 'disques', vide: null });
    const apres = changerMateriel(app, m, 7).etats['leg-curl']!;
    expect([apres.phase.nom, texteCharge(apres.charge, m)]).toEqual(['calibrage', 'Machine à vide']);
  });
  it('semaine légère : 1 série ; séance en plus « Fessiers » et focus : jamais', () => {
    const allegee = semaineType(contexteSemaine(6, { allegee: true })).find((x) => x.id === 'fessiers-b')!;
    expect(allegee.blocs.at(-1)!.items).toMatchObject([{ exo: 'leg-curl', series: 1 }]);
    const app = vecu(5);
    for (const { choix } of CHOIX_EN_PLUS) expect(ids(seanceEnPlus(app, jour(6), choix)), choix).not.toContain('leg-curl');
  });
});

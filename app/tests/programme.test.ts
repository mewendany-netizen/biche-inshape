/** Séances et volumes de chaque semaine. */
import { describe, expect, it } from 'vitest';
import { remplacant } from '../src/moteur/ajustements';
import { type Zone, exercice, regle, reposDe } from '../src/moteur/bibliotheque';
import { EXERCICES } from '../src/moteur/exercices';
import { materielParDefaut } from '../src/moteur/materiel';
import { semaineTractions, semaineType } from '../src/moteur/programme';
import { nouvelEtat } from '../src/moteur/progression';
import { CRITERES_AUCUN, type Seance, contexteSemaine } from '../src/moteur/seances';

/** Volume direct par semaine, dans les catégories des tableaux du cahier des charges. */
function volume(seances: Seance[], avecFacultatives = false) {
  const v = { fessiers: 0, biceps: 0, triceps: 0, dos: 0, arriere: 0, pecs: 0, cote: 0, developpe: 0, abdos: 0 };
  for (const x of seances) {
    if (x.facultative && !avecFacultatives) continue;
    for (const i of x.blocs.flatMap((b) => b.items)) {
      const e = exercice(i.exo);
      if (e.zone === 'fessiers') v.fessiers += i.series;
      if (e.muscles.includes('biceps')) v.biceps += i.series;
      if (e.muscles.includes('triceps')) v.triceps += i.series;
      if (e.muscles.includes('dos')) v.dos += i.series;
      if (e.muscles.includes('arriereEpaule')) v.arriere += i.series;
      if (e.zone === 'pecs') v.pecs += i.series;
      if (e.muscles.includes('epaules')) v[e.id.includes('elevation') ? 'cote' : 'developpe'] += i.series;
      if (e.zone === 'abdos') v.abdos += i.series;
    }
  }
  return v;
}
const ids = (x: Seance) => x.blocs.flatMap((b) => b.items.map((i) => i.exo));
const fessiersParSeance = (x: Seance) =>
  x.blocs
    .flatMap((b) => b.items)
    .filter((i) => exercice(i.exo).zone === 'fessiers')
    .reduce((n, i) => n + i.series, 0);

describe('Bibliothèque', () => {
  it('79 exercices : 21 fessiers, 14 bras, 12 dos, 9 épaules, 9 pecs, 12 abdos, 2 jambes', () => {
    const n = (z: Zone) => EXERCICES.filter((e) => e.zone === z).length;
    expect(EXERCICES.length).toBe(79);
    expect([n('fessiers'), n('bras'), n('dos'), n('epaules'), n('pecs'), n('abdos'), n('jambes')]).toEqual([21, 14, 12, 9, 9, 12, 2]);
    expect(new Set(EXERCICES.map((e) => e.id)).size).toBe(79);
  });
  it('chaque remplaçant existe', () => {
    for (const e of EXERCICES) for (const r of e.remplacants) expect(() => exercice(r), `${e.id} → ${r}`).not.toThrow();
  });
  it('fourchettes : dos et pecs 10-12 en semaines 1-2, puis 8-12', () => {
    expect([regle('tirage-vertical', 1).bas, regle('tirage-vertical', 1).haut]).toEqual([10, 12]);
    expect([regle('chest-press-machine', 3).bas, regle('chest-press-machine', 3).haut]).toEqual([8, 12]);
    expect([regle('tractions-elastique', 1).bas, regle('tractions-elastique', 1).haut]).toEqual([6, 10]);
    expect([regle('rdl-halteres', 1).bas, regle('rdl-halteres', 1).haut]).toEqual([10, 12]);
  });
  it('fourchettes larges : bras sauf dips, élévations, oiseau ; dépassement large : + abductions', () => {
    expect(exercice('curl-incline-halteres').incrementLarge).toBe(true);
    expect(exercice('dips-assistes-machine').incrementLarge).toBe(false);
    expect(exercice('oiseau-machine').incrementLarge).toBe(true);
    for (const id of ['abduction-pendule', 'abduction-machine']) {
      expect(exercice(id).incrementLarge).toBe(false);
      expect(exercice(id).depassementLarge).toBe(true);
    }
    expect(exercice('rdl-halteres').grosExo).toBe(true);
    expect(exercice('kickback-poulie').grosExo).toBe(false);
  });
});

describe('Cycle 1 : séances et volumes des tableaux', () => {
  it("semaine 1 : 2 séances, Fessiers A avec l'abduction", () => {
    const s = semaineType(contexteSemaine(1));
    expect(s.map((x) => [x.id, x.jour])).toEqual([
      ['fessiers-a', 'lundi'],
      ['haut-du-corps', 'vendredi'],
    ]);
    expect(ids(s[0] as Seance)).toEqual(['rdl-halteres', 'hip-thrust-machine', 'step-up-banc-bas', 'abduction-pendule']);
    expect(volume(s)).toEqual({ fessiers: 8, biceps: 3, triceps: 3, dos: 4, arriere: 2, pecs: 2, cote: 2, developpe: 0, abdos: 2 });
    expect((s[1] as Seance).blocs.flatMap((b) => b.items).reduce((n, i) => n + i.series, 0)).toBe(18);
  });
  it('semaine 2 : 3 séances, fessiers 16, abdos 4', () => {
    const s = semaineType(contexteSemaine(2));
    expect(s.map((x) => x.id)).toEqual(['fessiers-a', 'haut-du-corps', 'fessiers-b']);
    expect(volume(s)).toEqual({ fessiers: 16, biceps: 3, triceps: 3, dos: 4, arriere: 2, pecs: 2, cote: 2, developpe: 0, abdos: 4 });
  });
  it('semaines 3-8 : fessiers 20, bras 7 + 7, dos 8, épaules 4, abdos 5 ; Haut du corps à 26 séries', () => {
    for (const w of [3, 4, 5, 6, 7, 8]) {
      const s = semaineType(contexteSemaine(w));
      expect(volume(s), `S${w}`).toEqual({
        fessiers: 20,
        biceps: 7,
        triceps: 7,
        dos: 8,
        arriere: 2,
        pecs: 3,
        cote: 4,
        developpe: 0,
        abdos: 5,
      });
      expect((s[1] as Seance).blocs.flatMap((b) => b.items).reduce((n, i) => n + i.series, 0)).toBe(26);
      for (const x of s) expect(fessiersParSeance(x)).toBeLessThanOrEqual(12);
    }
  });
  it('semaines 9-12 : fessiers 24, dos 11, élévations 7', () => {
    for (const w of [9, 10, 11, 12]) {
      expect(volume(semaineType(contexteSemaine(w))), `S${w}`).toEqual({
        fessiers: 24,
        biceps: 7,
        triceps: 7,
        dos: 11,
        arriere: 2,
        pecs: 3,
        cote: 7,
        developpe: 0,
        abdos: 5,
      });
    }
  });
  it("blocs d'exercices : S1-2, S3-4, S5-8, S9-12", () => {
    expect(ids(semaineType(contexteSemaine(4))[0] as Seance).slice(0, 4)).toEqual([
      'rdl-halteres',
      'hip-thrust-barre',
      'step-up-banc-bas',
      'kickback-poulie',
    ]);
    expect(ids(semaineType(contexteSemaine(5))[2] as Seance).slice(0, 4)).toEqual([
      'squat-machine',
      'kas-glute-bridge',
      'split-squat-bulgare',
      'abduction-pendule',
    ]);
    expect(ids(semaineType(contexteSemaine(9))[2] as Seance).slice(0, 4)).toEqual([
      'presse-pieds-hauts',
      'hip-thrust-machine',
      'split-squat-bulgare',
      'abduction-pendule',
    ]);
  });
  it('tractions les semaines impaires dès la semaine 3, tirage vertical les semaines paires', () => {
    expect([1, 2, 3, 4, 5, 13, 14, 15].map(semaineTractions)).toEqual([false, false, true, false, true, true, false, true]);
    expect(ids(semaineType(contexteSemaine(3))[1] as Seance)[0]).toBe('tractions-elastique');
    expect(ids(semaineType(contexteSemaine(4))[1] as Seance)[0]).toBe('tirage-vertical');
  });
  it('les 4 incontournables bras chaque semaine dès la semaine 3', () => {
    for (let w = 3; w <= 25; w++) {
      for (const f of [3, 4] as const) {
        const tous = semaineType(contexteSemaine(w, { formule: f })).flatMap(ids);
        for (const b of ['curl-incline-halteres', 'curl-pupitre-haltere', 'extension-haltere-assise', 'extension-poulie-corde'])
          expect(tous, `S${w} F${f} ${b}`).toContain(b);
      }
    }
  });
});

describe('Semaine 13 : transition', () => {
  it('séances de la semaine 12, moitié des séries arrondie au-dessus, allégées', () => {
    const s12 = semaineType(contexteSemaine(12));
    const s13 = semaineType(contexteSemaine(13));
    expect(s13.map((x) => x.id)).toEqual(s12.map((x) => x.id));
    for (let k = 0; k < s12.length; k++) {
      const a = (s12[k] as Seance).blocs.flatMap((b) => b.items);
      const b = (s13[k] as Seance).blocs.flatMap((bb) => bb.items);
      expect(b.map((i) => i.exo)).toEqual(a.map((i) => i.exo));
      expect(b.map((i) => i.series)).toEqual(a.map((i) => Math.ceil(i.series / 2)));
      expect((s13[k] as Seance).allegee).toBe(true);
    }
  });
});

describe('Cycle 2', () => {
  it('formule 4 : Tirage, Fessiers A, Bonus (facultatif), Fessiers B, Poussée', () => {
    const s = semaineType(contexteSemaine(14));
    expect(s.map((x) => [x.id, x.jour, x.facultative])).toEqual([
      ['tirage', 'lundi', false],
      ['fessiers-a', 'mardi', false],
      ['bonus', 'mercredi', true],
      ['fessiers-b', 'vendredi', false],
      ['poussee', 'samedi', false],
    ]);
  });
  it('volumes du tableau « Volume direct par semaine » (formule 4), sans et avec bonus', () => {
    expect(volume(semaineType(contexteSemaine(14)))).toEqual({
      fessiers: 24,
      biceps: 8,
      triceps: 8,
      dos: 11,
      arriere: 3,
      pecs: 6,
      cote: 4,
      developpe: 3,
      abdos: 8,
    });
    expect(volume(semaineType(contexteSemaine(18)))).toEqual({
      fessiers: 26,
      biceps: 8,
      triceps: 8,
      dos: 11,
      arriere: 3,
      pecs: 6,
      cote: 4,
      developpe: 3,
      abdos: 8,
    });
    expect(volume(semaineType(contexteSemaine(22)))).toEqual({
      fessiers: 26,
      biceps: 8,
      triceps: 8,
      dos: 11,
      arriere: 3,
      pecs: 7,
      cote: 4,
      developpe: 3,
      abdos: 8,
    });
    const bonus = volume(semaineType(contexteSemaine(14)), true);
    expect([bonus.biceps, bonus.triceps, bonus.cote, bonus.abdos]).toEqual([14, 14, 7, 11]);
  });
  it("formule 3 : volumes de l'onglet principal (dos 11, bras 8, pecs 3, épaules 4 + 3, abdos 5)", () => {
    for (const w of [14, 18, 22]) {
      const v = volume(semaineType(contexteSemaine(w, { formule: 3 })));
      expect(v, `S${w}`).toMatchObject({ biceps: 8, triceps: 8, dos: 11, arriere: 3, pecs: 3, cote: 4, developpe: 3, abdos: 5 });
      const hc = semaineType(contexteSemaine(w, { formule: 3 }))[1] as Seance;
      expect(hc.blocs.flatMap((b) => b.items).reduce((n, i) => n + i.series, 0)).toBe(27);
    }
  });
  it('chaque exercice de la formule 3 existe aussi dans la formule 4 au même bloc', () => {
    for (const w of [14, 15, 18, 22, 23]) {
      const f4 = new Set(semaineType(contexteSemaine(w, { formule: 4 })).flatMap(ids));
      for (const id of semaineType(contexteSemaine(w, { formule: 3 })).flatMap(ids)) expect(f4.has(id), `S${w} ${id}`).toBe(true);
    }
  });
  it("techniques : tempo lent au hip thrust en bloc 2, dropset sur l'abduction en blocs 1 et 3, versions lestées", () => {
    const it = (w: number, id: string) =>
      semaineType(contexteSemaine(w))
        .flatMap((x) => x.blocs.flatMap((b) => b.items))
        .find((i) => i.exo === id);
    expect(it(18, 'hip-thrust-barre')?.tempoLent).toBe(true);
    expect(it(14, 'hip-thrust-barre')?.tempoLent).toBe(false);
    expect(it(14, 'abduction-pendule')?.dropset).toBe(true);
    expect(it(18, 'abduction-pendule')?.dropset).toBe(false);
    expect(it(22, 'abduction-pendule')?.dropset).toBe(true);
    expect(it(14, 'step-up-banc-bas')).toMatchObject({ leste: true, illustration: 'step-up-leste' });
    expect(it(22, 'split-squat-bulgare')).toMatchObject({ leste: true, illustration: 'split-squat-bulgare-leste', series: 3 });
  });
  it("exos à critère : sinon l'exo du bloc précédent", () => {
    const tous = (w: number, c = CRITERES_AUCUN) => semaineType(contexteSemaine(w, { criteres: c })).flatMap(ids);
    expect(tous(22)).toContain('tirage-machine-prise-large');
    expect(tous(22, { ...CRITERES_AUCUN, rowingBarre: true })).toContain('rowing-barre-buste-penche');
    expect(tous(22)).toContain('ecarte-poulie-bas-haut');
    expect(tous(22, { ...CRITERES_AUCUN, developpeCoucheBarre: true })).toContain('developpe-couche-barre');
    expect(tous(22)).toContain('releve-jambes-allongee');
    expect(tous(22, { ...CRITERES_AUCUN, rollOut: true })).toContain('roll-out-genoux');
    expect(tous(15)).toContain('planche');
    expect(tous(15, { ...CRITERES_AUCUN, plancheLestee: true })).toContain('planche-lestee');
  });
  it('essai de traction sans aide en fin de Tirage, les semaines avec tractions', () => {
    const c = { ...CRITERES_AUCUN, tractionsSansAide: true };
    expect(semaineType(contexteSemaine(15, { criteres: c }))[0]?.essaiTractionSansAide).toBe(true);
    expect(semaineType(contexteSemaine(16, { criteres: c }))[0]?.essaiTractionSansAide).toBe(false);
  });
});

describe('Bilan de la semaine 13 et récap', () => {
  it('+1 série sur les 2 premiers exercices ⭐ de la zone, dans la limite des plafonds', () => {
    const avant = volume(semaineType(contexteSemaine(18)));
    const apres = volume(semaineType(contexteSemaine(18, { zonesBilan: ['fessiers'] })));
    expect(apres.fessiers).toBe(avant.fessiers + 2);
    for (const x of semaineType(contexteSemaine(18, { zonesBilan: ['fessiers'] }))) expect(fessiersParSeance(x)).toBeLessThanOrEqual(14);
  });
  it('bilan « bras » : 1 série de moins à la zone la moins prioritaire de la séance (hors superset)', () => {
    const s = semaineType(contexteSemaine(14, { zonesBilan: ['bras'] }));
    const tirage = s[0] as Seance;
    const items = tirage.blocs.flatMap((b) => b.items);
    expect(items.find((i) => i.exo === 'curl-incline-halteres')?.series).toBe(5);
    expect(items.find((i) => i.exo === 'extension-haltere-assise')?.series).toBe(5);
    expect(items.find((i) => i.exo === 'crunch-poulie')?.series).toBe(0 + 1); // 2 → 1 (une seule fois par série ajoutée possible)
  });
  it('récap : +1 série sur le premier exercice ⭐ de la zone, jamais pour les pecs', () => {
    const avant = volume(semaineType(contexteSemaine(6)));
    const apres = volume(semaineType(contexteSemaine(6, { zonesRecap: ['dos', 'pecs'] })));
    expect(apres.dos).toBe(avant.dos + 1);
    expect(apres.pecs).toBe(avant.pecs);
  });
});

describe('Matériel absent de la salle', () => {
  it("l'incontournable passe à sa variante : hip thrust machine → pont fessier (S1-2), hip thrust barre ensuite", () => {
    expect(ids(semaineType(contexteSemaine(1, { indisponibles: ['hip-thrust-machine'] }))[0] as Seance)).toContain('pont-fessier-au-sol');
    expect(ids(semaineType(contexteSemaine(9, { indisponibles: ['hip-thrust-machine'] }))[2] as Seance)).toContain('hip-thrust-barre');
  });
  it('jamais deux fois le même exercice dans une séance', () => {
    // FA S9 a déjà le hip thrust barre : si la presse une jambe... cas général sur toutes les semaines
    for (let w = 1; w <= 25; w++) {
      for (const indispo of EXERCICES.filter((e) => e.statut === 'plan' || e.statut === 'plusTard').map((e) => e.id)) {
        for (const x of semaineType(contexteSemaine(w, { indisponibles: [indispo] }))) {
          const l = ids(x);
          expect(new Set(l).size, `S${w} ${indispo} ${x.id}`).toBe(l.length);
          expect(l).not.toContain(indispo);
        }
      }
    }
  });
  it('élastiques oubliés : « Remplacer » propose le tirage vertical', () => {
    expect(remplacant('tractions-elastique', 5, new Set(), new Set())).toBe('tirage-vertical');
  });
});

describe('Rowing assis à la poulie pour débuter (décision du 24/12)', () => {
  it('semaines 1 et 2, à la place de l’haltère ; l’haltère dès la semaine 3, avec sa séance test', () => {
    for (const formule of [3, 4] as const)
      for (let w = 1; w <= 25; w++) {
        const tous = semaineType(contexteSemaine(w, { formule })).flatMap(ids);
        expect(tous.includes('rowing-assis-poulie'), `S${w}`).toBe(w <= 2);
        expect(tous.includes('rowing-haltere-un-bras'), `S${w}`).toBe(w >= 3);
      }
  });
  it('même place, mêmes séries, 10 à 12 répétitions, premier cran ; pris ou absent : l’haltère', () => {
    const haut = semaineType(contexteSemaine(2)).find((s) => s.id === 'haut-du-corps')!;
    const bloc = haut.blocs.find((b) => b.emplacement === 'hc-epaisseur')!;
    expect(bloc.items).toMatchObject([{ exo: 'rowing-assis-poulie', series: 2 }]);
    const r = regle('rowing-assis-poulie', 1);
    expect([r.bas, r.haut]).toEqual([10, 12]);
    expect(nouvelEtat(r, materielParDefaut()).charge).toEqual({ type: 'crans', machine: 'poulie', cran: 1 });
    expect(remplacant('rowing-assis-poulie', 1, new Set(ids(haut)), new Set())).toBe('rowing-haltere-un-bras');
    expect(nouvelEtat(regle('rowing-haltere-un-bras', 3), materielParDefaut()).phase.nom).toBe('calibrage');
  });
});

describe('Triceps à la poulie pour débuter (décision du 24/12)', () => {
  it('semaines 1 et 2 : poulie corde à la place de l’haltère, même superset ; l’haltère dès la semaine 3', () => {
    const superset = (w: number) =>
      semaineType(contexteSemaine(w))
        .find((s) => s.id === 'haut-du-corps')!
        .blocs.find((b) => b.emplacement === 'hc-superset-bras')!
        .items.map((i) => [i.exo, i.series]);
    for (const w of [1, 2])
      expect(superset(w)).toEqual([
        ['curl-incline-halteres', 3],
        ['extension-poulie-corde', 3],
      ]);
    expect(superset(3)).toEqual([
      ['curl-incline-halteres', 3],
      ['extension-haltere-assise', 3],
    ]);
  });
  it('semaines 1 à 8 : la poulie a toujours plus de séries de triceps que l’haltère', () => {
    for (let w = 1; w <= 8; w++) {
      const t = semaineType(contexteSemaine(w))
        .flatMap((s) => s.blocs.flatMap((b) => b.items))
        .filter((i) => exercice(i.exo).muscles.includes('triceps'));
      const n = (oui: boolean) =>
        t.filter((i) => (exercice(i.exo).equipement.type === 'machine') === oui).reduce((k, i) => k + i.series, 0);
      expect(n(true), `S${w}`).toBeGreaterThan(n(false));
    }
  });
});

describe('Abduction au pendule (décision du 24/12)', () => {
  it('remplace partout l’abduction machine, qui reste dans la bibliothèque', () => {
    for (const formule of [3, 4] as const)
      for (let w = 1; w <= 25; w++) {
        const tous = semaineType(contexteSemaine(w, { formule })).flatMap(ids);
        expect(tous, `S${w}`).toContain('abduction-pendule');
        expect(tous, `S${w}`).not.toContain('abduction-machine');
      }
    expect(exercice('abduction-machine').nom).toBe('Abduction machine');
  });
  it('12 à 15 par jambe, 1 min 30 de repos, départ au premier cran', () => {
    const e = exercice('abduction-pendule');
    expect([e.bas, e.haut, e.cote, reposDe(e.id)]).toEqual([12, 15, 'jambe', 90]);
    const etat = nouvelEtat(regle(e.id, 1), materielParDefaut());
    expect(etat).toMatchObject({ charge: { type: 'crans', machine: 'pendule', cran: 1 }, phase: { nom: 'calibrage' } });
  });
  it('pendule pris ou absent : la version au sol, sans matériel ; puis l’abduction machine', () => {
    expect(remplacant('abduction-pendule', 5, new Set(), new Set())).toBe('abduction-couchee-cote');
    expect(remplacant('abduction-pendule', 5, new Set(), new Set(['abduction-couchee-cote']))).toBe('abduction-machine');
  });
});

describe('Semaine légère', () => {
  it('moitié des séries, pas de dropset', () => {
    const s = semaineType(contexteSemaine(14, { allegee: true }));
    const abd = s.flatMap((x) => x.blocs.flatMap((b) => b.items)).find((i) => i.exo === 'abduction-pendule');
    expect(abd).toMatchObject({ series: 2, dropset: false });
    expect(s.every((x) => x.allegee)).toBe(true);
  });
});

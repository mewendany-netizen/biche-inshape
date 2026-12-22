/** Versions, migrations, exporter, importer, données abîmées. */
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { regle } from '../src/moteur/bibliotheque';
import { commencerEssai, essaiFini, essaiPossible, reglagesDeLEssai } from '../src/moteur/essai';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { ajouterNote, ajouterPoids } from '../src/moteur/notes';
import { planDeLaSemaine } from '../src/moteur/plan';
import { type FinDeSeance, preparer, terminer } from '../src/moteur/preparation';
import { estTermine, serieCourante, valider } from '../src/moteur/progression';
import { ajouterJours } from '../src/moteur/rythme';
import { contexteDeLaSemaine, formuleDeLaSemaine, seancesDeLaSemaine } from '../src/moteur/semaine';
import { VERSION_DONNEES, ecrireFichier, exporter, importer, lireFichier, rappelSauvegarde } from '../src/stockage/donnees';
import { charger, enregistrer, magasinIndexedDB, magasinLocalStorage, magasinMemoire } from '../src/stockage/magasin';
import { ajouterSouci, lireSoucis, pageSoucis } from '../src/stockage/soucis';

const DEPART = '2027-01-04';
const jour = (w: number, j = 0) => ajouterJours(DEPART, (w - 1) * 7 + j);

/** 3 semaines de fausses données réalistes. */
function troisSemaines(): EtatApp {
  let app = nouvelleApp(DEPART);
  for (let w = 1; w <= 3; w++) {
    for (const pl of planDeLaSemaine(app, jour(w))) {
      if (pl.date === null) continue;
      const p = preparer(app, pl.seance, contexteDeLaSemaine(app, pl.date).semaine, pl.date);
      const fin: FinDeSeance = {
        deroulements: p.exos.map((e) => {
          let d = e.deroulement;
          while (!estTermine(d)) d = valider(d, regle(e.item.exo, p.semaine), app.materiel, serieCourante(d)?.question ? '5+' : null);
          return d;
        }),
        ressenti: 'bien',
        avis: p.exos.map(() => 'bien' as const),
      };
      app = terminer(app, p, fin, pl.date);
    }
  }
  app = ajouterPoids(app, jour(2), 45200);
  return ajouterNote(app, jour(3), 'Machine à tirage n° 4, siège sur 5.');
}

describe('Format des données', () => {
  it("3 semaines de données : enregistrées puis relues à l'identique", () => {
    const app = troisSemaines();
    expect(app.journal.length).toBe(8);
    expect(lireFichier(ecrireFichier(app))).toEqual(app);
  });
  it("données d'une version précédente (version 0) : migrées, et l'app continue", () => {
    const app = troisSemaines();
    const ancien: Record<string, unknown> = { ...app, formule: 3 };
    for (const k of ['formules', 'joursDeSalle', 'decisions', 'remplacerOuvert', 'poids', 'notes', 'derniereCopie']) delete ancien[k];
    const lu = lireFichier(JSON.stringify({ app: 'biche-inshape', version: 0, enregistre: '2027-01-24T10:00:00Z', etat: ancien }));
    expect(lu.journal).toEqual(app.journal);
    expect(lu.etats).toEqual(app.etats);
    expect(lu.joursDeSalle).toEqual([0, 1, 2, 4, 5]);
    expect(formuleDeLaSemaine(lu, '2027-06-07')).toBe(3);
    expect(seancesDeLaSemaine(lu, jour(4)).length).toBe(3);
  });
  it("fichier refusé s'il n'est pas une sauvegarde, ou s'il vient d'une version plus récente", () => {
    expect(() => lireFichier('bonjour')).toThrow("Ce fichier n'est pas une sauvegarde Biche InShape.");
    expect(() => lireFichier('{"app":"autre","version":1,"etat":{}}')).toThrow("n'est pas une sauvegarde");
    expect(() => lireFichier(JSON.stringify({ app: 'biche-inshape', version: VERSION_DONNEES + 1, etat: { depart: DEPART } }))).toThrow(
      'plus récente',
    );
  });
});

describe('Exporter, Importer, rappel', () => {
  it('export puis import : tout est récupéré, avec la date de la copie', () => {
    const app = troisSemaines();
    const ex = exporter(app, jour(3, 6), new Date('2027-01-24T18:00:00Z'));
    expect(ex.nom).toBe('biche-inshape-sauvegarde-2027-01-24.json');
    const repris = importer(ex.texte);
    expect(repris).toEqual(ex.etat);
    expect(repris.derniereCopie).toBe('2027-01-24');
  });
  it('rappel discret chaque dimanche', () => {
    expect(rappelSauvegarde('2027-01-10')).toBe(true);
    expect(rappelSauvegarde('2027-01-11')).toBe(false);
  });
});

describe('Magasins', () => {
  it('IndexedDB : enregistrer puis charger', async () => {
    const m = magasinIndexedDB(new IDBFactory());
    expect(await charger(m)).toBeNull();
    const app = troisSemaines();
    await enregistrer(m, app);
    expect(await charger(m)).toEqual(app);
    const app2 = ajouterNote(app, jour(4), 'Encore une note');
    await enregistrer(m, app2);
    expect(await charger(m)).toEqual(app2);
  });
  it('localStorage (repli) et mémoire', async () => {
    const donnees = new Map<string, string>();
    const ls = {
      getItem: (k: string) => donnees.get(k) ?? null,
      setItem: (k: string, v: string) => void donnees.set(k, v),
    } as unknown as Storage;
    const app = troisSemaines();
    for (const m of [magasinLocalStorage(ls), magasinMemoire()]) {
      await enregistrer(m, app);
      expect(await charger(m)).toEqual(app);
    }
  });
});

describe("Semaine d'essai et soucis signalés", () => {
  it('chaque clé a sa place : les vraies données, l’essai et les soucis ne se mélangent pas', async () => {
    const idb = new IDBFactory();
    const reel = magasinIndexedDB(idb, 'etat');
    const essai = magasinIndexedDB(idb, 'essai');
    await reel.ecrire('vrai');
    await essai.ecrire('essai');
    expect(await reel.lire()).toBe('vrai');
    expect(await essai.lire()).toBe('essai');
    await essai.effacer();
    expect(await essai.lire()).toBeNull();
    expect(await reel.lire()).toBe('vrai');
    const ls = new Map<string, string>();
    const faux = {
      getItem: (k: string) => ls.get(k) ?? null,
      setItem: (k: string, v: string) => void ls.set(k, v),
      removeItem: (k: string) => void ls.delete(k),
    } as unknown as Storage;
    const a = magasinLocalStorage(faux, 'essai');
    await a.ecrire('x');
    await a.effacer();
    expect(await a.lire()).toBeNull();
  });

  it("l'essai démarre cette semaine, ne touche pas aux vraies données et rend les réglages de la salle", () => {
    const reel = nouvelleApp('2027-01-04');
    expect(essaiPossible(reel, '2026-12-30')).toBe(true);
    expect(essaiPossible(reel, '2027-01-04')).toBe(false);
    const e = commencerEssai(reel, '2026-12-30');
    expect(e.depart).toBe('2026-12-28');
    // Essai commencé un mercredi : aucune séance n'est prévue, donc manquée, lundi ou mardi.
    for (const p of planDeLaSemaine(e, '2026-12-30')) expect(p.date === null || p.date >= '2026-12-30', p.seance.nom).toBe(true);
    expect(e.journal).toEqual([]);
    const e2 = {
      ...e,
      materiel: { ...e.materiel, plusPetitDisque: 5000 as const },
      joursDeSalle: [0, 2, 4],
      notes: [{ id: 1, date: '2026-12-30', texte: 'essai' }],
    };
    expect(essaiFini(reel, '2027-01-03')).toBe(false);
    expect(essaiFini(reel, '2027-01-04')).toBe(true);
    const apres = reglagesDeLEssai(reel, e2);
    expect(apres.materiel.plusPetitDisque).toBe(5000);
    expect(apres.joursDeSalle).toEqual([0, 2, 4]);
    expect(apres.notes).toEqual([]);
    expect(apres.journal).toEqual([]);
    expect(apres.depart).toBe('2027-01-04');
  });

  it('les soucis : ajout, lecture, page pour Mewen (texte échappé)', () => {
    let l = lireSoucis(null);
    l = ajouterSouci(l, {
      quand: '2026-12-30T18:02:00',
      date: '2026-12-30',
      ecran: 'seance',
      texte: 'Le <bouton> ne marche pas',
      image: null,
      details: { semaine: '1' },
    });
    l = ajouterSouci(l, {
      quand: '2026-12-31T18:02:00',
      date: '2026-12-31',
      ecran: 'accueil',
      texte: '',
      image: 'data:image/png;base64,AAAA',
      details: {},
    });
    expect(l.map((s) => s.id)).toEqual([1, 2]);
    expect(lireSoucis(JSON.stringify(l))).toEqual(l);
    expect(lireSoucis('pas du json')).toEqual([]);
    const p = pageSoucis(l);
    expect(p).toContain('Le &lt;bouton&gt; ne marche pas');
    expect(p).toContain('<img src="data:image/png;base64,AAAA"');
    expect(p).toContain('Soucis signalés (2)');
  });
});

describe('Données abîmées', () => {
  const bon = () => JSON.parse(ecrireFichier(troisSemaines())) as { etat: Record<string, unknown> };
  it('de vraies données passent, chaque champ abîmé est refusé', () => {
    expect(() => lireFichier(JSON.stringify(bon()))).not.toThrow();
    for (const champ of Object.keys(bon().etat)) {
      for (const mauvais of [5, 'x', { a: 1 }, [{ a: 1 }]]) {
        const b = bon();
        b.etat[champ] = mauvais;
        // Un objet incomplet est permis ici : « remplacerOuvert » est une table libre, « materiel » reprend ses valeurs par défaut.
        const permis = ['remplacerOuvert', 'materiel'].includes(champ) && typeof mauvais === 'object' && !Array.isArray(mauvais);
        if (!permis) expect(() => lireFichier(JSON.stringify(b)), `${champ} = ${JSON.stringify(mauvais)}`).toThrow(/abîmée/);
      }
    }
  });
});

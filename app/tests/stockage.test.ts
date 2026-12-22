import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import {
  type EtatApp,
  type FinDeSeance,
  ajouterJours,
  ajouterNote,
  ajouterPoids,
  contexteDeLaSemaine,
  estTermine,
  formuleDeLaSemaine,
  nouvelleApp,
  planDeLaSemaine,
  preparer,
  regle,
  seancesDeLaSemaine,
  serieCourante,
  terminer,
  valider,
} from '../src/moteur';
import { VERSION_DONNEES, ecrireFichier, exporter, importer, lireFichier, rappelSauvegarde } from '../src/stockage/donnees';
import { charger, enregistrer, magasinIndexedDB, magasinLocalStorage, magasinMemoire } from '../src/stockage/magasin';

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
  it('3 semaines de données : enregistrées puis relues à l\'identique', () => {
    const app = troisSemaines();
    expect(app.journal.length).toBe(8);
    expect(lireFichier(ecrireFichier(app))).toEqual(app);
  });
  it('données d\'une version précédente (version 0) : migrées, et l\'app continue', () => {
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
  it('fichier refusé s\'il n\'est pas une sauvegarde, ou s\'il vient d\'une version plus récente', () => {
    expect(() => lireFichier('bonjour')).toThrow("Ce fichier n'est pas une sauvegarde Biche InShape.");
    expect(() => lireFichier('{"app":"autre","version":1,"etat":{}}')).toThrow("n'est pas une sauvegarde");
    expect(() => lireFichier(JSON.stringify({ app: 'biche-inshape', version: VERSION_DONNEES + 1, etat: { depart: DEPART } }))).toThrow('plus récente');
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
    const ls = { getItem: (k: string) => donnees.get(k) ?? null, setItem: (k: string, v: string) => void donnees.set(k, v) } as unknown as Storage;
    const app = troisSemaines();
    for (const m of [magasinLocalStorage(ls), magasinMemoire()]) {
      await enregistrer(m, app);
      expect(await charger(m)).toEqual(app);
    }
  });
});

/** « Passer » sur les exercices en secondes (demande de Mewen, 23/12) : jamais bloquée, et jamais compté comme fait. */
import { describe, expect, it } from 'vitest';
import { exercice, regle } from '../src/moteur/bibliotheque';
import { type nouvelleApp } from '../src/moteur/etat';
import { type Film, commence, enregistrerFilm, fini, nouveauFilm, passerSerie, repondre, serieTerminee } from '../src/moteur/film';
import { EXERCICES } from '../src/moteur/exercices';
import { materielParDefaut } from '../src/moteur/materiel';
import { cloturer, demarrer, estTermine, nouvelEtat, sauterSerie, valider } from '../src/moteur/progression';
import { seancesDeLaSemaine } from '../src/moteur/semaine';
import { SCENARIOS } from './scenarios';

const M = materielParDefaut();
const R = regle('planche', 10);
const NORMAL = { ...nouvelEtat(R, M), phase: { nom: 'normal' as const }, cible: 30 };
const RETOUR = { ressenti: 'bien', avis: 'bien', semaine: 10, cycle: 1, sansAugmentation: false } as const;

/** Tous les films de tous les scénarios, placés sur chaque exercice en secondes. */
function filmsEnSecondes(): { f: Film; k: number; app: ReturnType<typeof nouvelleApp> }[] {
  return Object.values(SCENARIOS).flatMap((sc) => {
    const app = sc.etat();
    if (sc.date < app.depart) return [];
    return seancesDeLaSemaine(app, sc.date).flatMap((s) => {
      const f = nouveauFilm(app, s, 10, sc.date, 0);
      return f.preparee.exos
        .map((x, k) => ({ f: { ...f, etape: { t: 'serie' as const, exo: k } }, k, app, unite: exercice(x.item.exo).unite }))
        .filter((x) => x.unite === 'secondes');
    });
  });
}

describe('Passer une série en secondes', () => {
  it('jamais de repos après une série passée, et on finit toujours par sortir de l’exercice', () => {
    const cas = filmsEnSecondes();
    expect(cas.length).toBeGreaterThan(5);
    for (const { f, k } of cas) {
      let g = f;
      for (let n = 0; n < 10 && !fini(g, k); n++) {
        g = passerSerie({ ...g, etape: { t: 'serie', exo: k } });
        expect(g.etape.t).not.toBe('repos');
      }
      expect(fini(g, k)).toBe(true);
      expect(commence(g, k)).toBe(false);
    }
  });

  it('exercice entièrement passé : 0 série faite, et rien ne change pour la prochaine fois', () => {
    for (const { f, k, app } of filmsEnSecondes()) {
      let g = f;
      while (!fini(g, k)) g = passerSerie({ ...g, etape: { t: 'serie', exo: k } });
      const a = enregistrerFilm(app, { ...g, ressenti: 'facile', avis: g.avis.map(() => 'trop facile') });
      const id = f.preparee.exos[k]!.item.exo;
      expect(a.journal[a.journal.length - 1]!.exos[k]).toMatchObject({ faites: 0, prevues: f.preparee.exos[k]!.item.series, series: [] });
      expect(a.etats[id]).toEqual(app.etats[id]);
    }
  });

  it('une série passée sur 3 : l’exercice ne devient pas plus dur', () => {
    let d = demarrer(R, NORMAL, M, { series: 3, allegee: false });
    d = sauterSerie(valider(d, R, M));
    expect(estTermine(d)).toBe(false);
    d = valider(d, R, M);
    expect(estTermine(d)).toBe(true);
    expect(d.reponses).toHaveLength(2);
    expect(cloturer(R, NORMAL, M, d, RETOUR)).toEqual(NORMAL);
    // Les 3 faites : la durée monte, comme avant
    let e = demarrer(R, NORMAL, M, { series: 3, allegee: false });
    for (let i = 0; i < 3; i++) e = valider(e, R, M);
    expect(cloturer(R, NORMAL, M, e, RETOUR).cible).toBeGreaterThan(30);
  });

  it('aucun exercice en secondes n’a de séance test (« Passer » n’a donc pas à la gérer)', () => {
    for (const e of EXERCICES.filter((x) => x.unite === 'secondes')) expect(nouvelEtat(regle(e.id, 10), M).phase.nom, e.id).toBe('normal');
  });

  it('après une série faite, une série passée garde ce qui est fait', () => {
    const { f, k, app } = filmsEnSecondes()[0]!;
    let g = serieTerminee(f, app);
    if (g.etape.t === 'question') g = repondre(g, app, '2-4');
    while (!fini(g, k)) g = passerSerie({ ...g, etape: { t: 'serie', exo: k } });
    expect(g.deroulements[k]!.reponses).toHaveLength(1);
  });
});

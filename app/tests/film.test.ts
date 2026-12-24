/** L'enchaînement d'une séance, du premier écran au dernier. */
import { describe, expect, it } from 'vitest';
import { regle, reposDe } from '../src/moteur/bibliotheque';
import { dureeEstimee } from '../src/moteur/duree';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import {
  type Etape,
  type Film,
  arreter,
  debutExo,
  demanderGene,
  dropsetFait,
  enregistrerFilm,
  etapeSuivante,
  etapesEchauffement,
  exosFaits,
  nouveauFilm,
  passerExo,
  passerFinisher,
  remplacerDansFilm,
  repondre,
  serieTerminee,
  seriesFaites,
} from '../src/moteur/film';
import { semaineType } from '../src/moteur/programme';
import { nouvelEtat } from '../src/moteur/progression';
import { niveauRecap, recapDeLaSemaine } from '../src/moteur/recap';
import { type Seance, contexteSemaine, zonesDeLaSeance } from '../src/moteur/seances';
import { seancesDeLaSemaine, semaineReelle } from '../src/moteur/semaine';
import { CITATIONS, citation } from '../src/ui/donnees/citations';
import { texteCible, texteDuree, texteSeries } from '../src/ui/textes';
import { fairePlan } from './scenarios';

const DEPART = '2026-12-07';

function seance(semaine: number, id: string, formule: 3 | 4 = 4): Seance {
  const s = semaineType(contexteSemaine(semaine, { formule })).find((x) => x.id === id);
  if (!s) throw new Error(`séance ${id} absente en semaine ${semaine}`);
  return s;
}

/** Joue le film jusqu'à l'écran de fin, en notant chaque étape. */
function jouer(app: EtatApp, f: Film, opts: { stop?: (f: Film) => boolean } = {}): { film: Film; etapes: Etape[] } {
  const etapes: Etape[] = [];
  let film = f;
  for (let n = 0; n < 2000; n++) {
    const e = film.etape;
    etapes.push(e);
    if (e.t === 'fin' || opts.stop?.(film)) return { film, etapes };
    if (e.t === 'serie') film = serieTerminee(film, app);
    else if (e.t === 'question') film = repondre(film, app, '2-4');
    else if (e.t === 'dropset') film = dropsetFait(film);
    else film = etapeSuivante(film);
  }
  throw new Error('le film ne finit pas');
}

describe('Le petit film', () => {
  it("enchaîne l'échauffement, les séries, la séance test et les repos, puis la fin (S1 Fessiers A)", () => {
    const app = nouvelleApp(DEPART);
    const s = seancesDeLaSemaine(app, DEPART)[0] as Seance;
    const f = nouveauFilm(app, s, 1, DEPART, 0);
    const { film, etapes } = jouer(app, f);
    expect(etapes.slice(0, 7).every((e) => e.t === 'echauffement')).toBe(true);
    expect(etapesEchauffement(s)).toHaveLength(7);
    // Séance test : une question « combien de plus ? » après les séries qui la demandent
    expect(etapes.some((e) => e.t === 'question')).toBe(true);
    // Un repos entre deux séries, jamais deux repos de suite, pas de repos à la fin
    for (let k = 1; k < etapes.length; k++) expect(etapes[k - 1]?.t === 'repos' && etapes[k]?.t === 'repos').toBe(false);
    expect(etapes[etapes.length - 2]?.t).not.toBe('repos');
    expect(film.etape.t).toBe('fin');
    const a = enregistrerFilm(app, { ...film, ressenti: 'bien', dureeMin: 46 });
    expect(a.journal).toHaveLength(1);
    expect(a.journal[0]?.dureeMin).toBe(46);
    for (const x of a.journal[0]?.exos ?? []) expect(x.faites).toBe(x.prevues);
  });

  it('superset : une série de chaque sans pause, puis un repos après la paire (le plus long des deux)', () => {
    const app = nouvelleApp(DEPART);
    const s = seance(14, 'tirage');
    const f = nouveauFilm(app, s, 14, DEPART, 0);
    const paire = f.preparee.exos.map((x, k) => (x.paire !== null ? k : -1)).filter((k) => k >= 0);
    expect(paire.length).toBeGreaterThanOrEqual(2);
    const [a, b] = paire as [number, number];
    const { etapes } = jouer(app, f);
    const series = etapes.map((e, i) => ({ e, i })).filter(({ e }) => e.t === 'serie' && (e.exo === a || e.exo === b));
    // A, B, A, B… et le repos seulement après B
    const ordre = series.map(({ e }) => (e as { exo: number }).exo);
    const distincts = ordre.filter((x, i) => i === 0 || x !== ordre[i - 1]);
    expect(distincts.slice(0, 4)).toEqual([a, b, a, b]);
    for (const { e, i } of series) {
      const suivante = etapes[i + 1];
      if ((e as { exo: number }).exo === a && suivante?.t !== 'question') expect(suivante?.t).toBe('serie');
    }
    // Le repos qui suit une série de B (dans la paire) dure le plus long des deux
    const repos = etapes.filter((e, i): e is Extract<Etape, { t: 'repos' }> => {
      const avant = etapes[i - 1];
      return e.t === 'repos' && avant !== undefined && (avant.t === 'serie' || avant.t === 'question') && avant.exo === b;
    });
    expect(repos.length).toBeGreaterThan(0);
    const attendu = Math.max(...[a, b].map((k) => reposDe(f.preparee.exos[k]!.item.exo)));
    expect(repos.every((r) => r.duree === attendu)).toBe(true);
  });

  it('finisher bras : écran « Dernier effort ! 7 min », et « Passer » passe tout le finisher', () => {
    const app = nouvelleApp(DEPART);
    const s = seance(3, 'fessiers-a');
    expect(s.blocs.some((b) => b.role === 'finisher')).toBe(true);
    const f = nouveauFilm(app, s, 3, DEPART, 0);
    const { film } = jouer(app, f, { stop: (x) => x.etape.t === 'finisher' });
    expect(film.etape.t).toBe('finisher');
    const g = passerFinisher(film);
    const fin = jouer(app, g).film;
    const a = enregistrerFilm(app, { ...fin, ressenti: 'bien' });
    const finisher = s.blocs.find((b) => b.role === 'finisher');
    const exosFinisher = a.journal[0]?.exos.filter((x) => x.emplacement === finisher?.emplacement) ?? [];
    expect(exosFinisher.length).toBe(2);
    expect(exosFinisher.every((x) => x.faites === 0)).toBe(true);
  });

  it('dropset : un écran juste après la dernière série (abduction, cycle 2)', () => {
    const app0 = nouvelleApp(DEPART);
    const r = regle('abduction-pendule', 14);
    // Abduction déjà calibrée, au cran 4 : une charge plus légère existe pour le dropset
    const app: EtatApp = {
      ...app0,
      etats: {
        'abduction-pendule': {
          ...nouvelEtat(r, app0.materiel),
          charge: { type: 'crans', machine: 'pendule', cran: 4 },
          cible: 15,
          phase: { nom: 'normal' },
        },
      },
    };
    const s = seance(14, 'fessiers-b');
    const f = nouveauFilm(app, s, 14, DEPART, 0);
    const k = f.preparee.exos.findIndex((x) => x.item.exo === 'abduction-pendule');
    expect(f.preparee.exos[k]?.dropset).not.toBeNull();
    const { etapes } = jouer(app, f);
    const i = etapes.findIndex((e) => e.t === 'dropset');
    expect(i).toBeGreaterThan(0);
    expect(etapes[i - 1]).toEqual({ t: 'serie', exo: k });
    expect(etapes.filter((e) => e.t === 'dropset')).toHaveLength(1);
  });

  it('arrêter la séance : ce qui est fait est gardé, le reste est passé', () => {
    const app = nouvelleApp(DEPART);
    const s = seancesDeLaSemaine(app, DEPART)[0] as Seance;
    const f = nouveauFilm(app, s, 1, DEPART, 0);
    const { film } = jouer(app, f, { stop: (x) => seriesFaites(x) === 3 });
    const g = arreter(film);
    expect(g.etape.t).toBe('fin');
    expect(exosFaits(g).length).toBeGreaterThan(0);
    const a = enregistrerFilm(app, { ...g, ressenti: 'dur' });
    const exos = a.journal[0]?.exos ?? [];
    expect(exos.reduce((n, x) => n + x.faites, 0)).toBeLessThan(exos.reduce((n, x) => n + x.prevues, 0));
  });

  it('remplacer : seulement avant la première série, même emplacement, mêmes séries', () => {
    const app = nouvelleApp(DEPART);
    const s = seancesDeLaSemaine(app, DEPART)[0] as Seance;
    let f = nouveauFilm(app, s, 1, DEPART, 0);
    f = { ...f, etape: debutExo(f, 0) };
    const avant = f.preparee.exos[0];
    const r = remplacerDansFilm(app, f, 0, 'prise');
    expect(r).not.toBeNull();
    const apres = r?.film.preparee.exos[0];
    expect(apres?.item.exo).not.toBe(avant?.item.exo);
    expect(apres?.emplacement).toBe(avant?.emplacement);
    expect(apres?.item.series).toBe(avant?.item.series);
    expect(r?.film.preparee.seance.ajustements.length).toBe(1);
    // Une fois la première série faite, plus de remplacement
    const g = r?.film as Film;
    const h = jouer(app, { ...g, etape: { t: 'serie', exo: 0 } }, { stop: (x) => seriesFaites(x) >= 1 }).film;
    expect(remplacerDansFilm(app, h, 0, 'prise')).toBeNull();
  });

  it("« Pas disponible dans ma salle » : l'exercice passe en Indisponible", () => {
    const app = nouvelleApp(DEPART);
    const s = seancesDeLaSemaine(app, DEPART)[0] as Seance;
    const f = nouveauFilm(app, s, 1, DEPART, 0);
    const exo = f.preparee.exos[0]?.item.exo as string;
    const r = remplacerDansFilm(app, f, 0, 'absent');
    expect(r?.app.indisponibles).toContain(exo);
  });

  it("la question du roll-out n'est posée que si une planche a été faite", () => {
    const app = nouvelleApp(DEPART);
    const s = seance(14, 'poussee');
    const f = nouveauFilm(app, s, 14, DEPART, 0);
    expect(demanderGene(f)).toBe(false);
    const fin = jouer(app, f).film;
    expect(demanderGene(fin)).toBe(fin.preparee.exos.some((x) => x.item.exo === 'planche'));
  });

  it('une séance en plus compte comme séance de la semaine', () => {
    const app = nouvelleApp(DEPART);
    const s = seance(1, 'haut-du-corps');
    const fin = jouer(app, nouveauFilm(app, { ...s, id: 'en-plus' }, 1, '2026-12-08', 0, { enPlus: true })).film;
    const a = enregistrerFilm(app, { ...fin, ressenti: 'facile' });
    expect(a.journal[0]?.enPlus).toBe(true);
  });
});

describe('« Passer cet exercice » (aucun remplaçant possible)', () => {
  const app = nouvelleApp(DEPART);
  const passe = (s: Seance, semaine: number, k: number) => {
    const f = nouveauFilm(app, s, semaine, '2026-12-21', 0);
    return passerExo({ ...f, etape: { t: 'serie', exo: k } }, k);
  };
  it("l'exercice suivant garde ses séries d'approche", () => {
    // le hip thrust calibré : une série d'approche l'attend après le RDL
    const e = nouvelEtat(regle('hip-thrust-barre', 5), app.materiel);
    const pret = {
      ...app,
      etats: { 'hip-thrust-barre': { ...e, phase: { nom: 'normal' as const }, charge: { ...e.charge, parCote: 10000 } as never } },
    };
    const f = nouveauFilm(pret, seance(5, 'fessiers-a'), 5, '2027-01-04', 0);
    expect(f.preparee.exos[1]?.approche.length).toBeGreaterThan(0);
    expect(passerExo({ ...f, etape: { t: 'serie', exo: 0 } }, 0).etape).toEqual({ t: 'approche', exo: 1, i: 0 });
  });
  it('le finisher garde son écran « Dernier effort ! »', () => {
    const s = seance(3, 'fessiers-a');
    expect(passe(s, 3, 3).etape).toEqual({ t: 'finisher', exo: 4 });
  });
  it("dernier exercice passé : l'essai de traction prévu est proposé", () => {
    const f = nouveauFilm(app, { ...seance(15, 'tirage'), essaiTractionSansAide: true }, 15, '2027-03-15', 0);
    const dernier = f.preparee.exos.length - 1;
    const reste = { ...f, passes: f.passes.map((_, j) => j !== dernier) };
    expect(passerExo(reste, dernier).etape).toEqual({ t: 'essai-traction' });
  });
  it('leg extension passé en dernier : fin de séance', () => {
    const s = seance(4, 'fessiers-a');
    const f = nouveauFilm(app, s, 4, '2026-12-28', 0);
    const dernier = f.preparee.exos.length - 1;
    expect(f.preparee.exos[dernier]?.item.exo).toBe('leg-extension');
    expect(passerExo({ ...f, passes: f.passes.map((_, j) => j !== dernier) }, dernier).etape).toEqual({ t: 'fin' });
  });
  it('finisher passé en semaine 4 : le leg extension arrive quand même', () => {
    const f = nouveauFilm(app, seance(4, 'fessiers-a'), 4, '2026-12-28', 0);
    const k = f.preparee.exos.findIndex((x) => x.item.exo === 'curl-pupitre-haltere');
    const g = passerFinisher({ ...f, passes: f.passes.map((_, j) => j < k), etape: { t: 'finisher', exo: k } });
    const apres = g.etape.t === 'repos' ? g.etape.apres : g.etape;
    expect(apres).toEqual({ t: 'serie', exo: f.preparee.exos.length - 1 });
  });
});

describe('Calculs des écrans', () => {
  it('fourchette affichée : celle de la semaine, et « 1 série » sans s', () => {
    expect(texteSeries('tirage-vertical', '2', 1)).toBe('2 séries de 10 à 12 répétitions');
    expect(texteSeries('tirage-vertical', '4', 3)).toBe('4 séries de 8 à 12 répétitions');
    expect(texteSeries('dead-bug', '1', 5)).toBe('1 série de 8 à 12 répétitions par côté');
    expect(texteSeries('gainage-lateral', '2', 2)).toBe('2 séries de 20 à 40 s par côté');
    expect(texteSeries('leg-extension', '2', 4)).toBe('2 séries de 8 à 12 répétitions');
  });

  it('durées estimées : cahier des charges, moins le repos gagné (1 min 30 au plus, décision du 23/12)', () => {
    expect(dureeEstimee(seance(1, 'fessiers-a'), 1, 4)).toBe(45);
    expect(dureeEstimee(seance(5, 'fessiers-a'), 5, 4)).toBe(45);
    expect(dureeEstimee(seance(9, 'fessiers-a', 3), 9, 3)).toBe(65);
    expect(dureeEstimee(seance(14, 'fessiers-a', 3), 14, 3)).toBe(70);
    expect(dureeEstimee(seance(14, 'haut-du-corps', 3), 14, 3)).toBe(65);
    expect(dureeEstimee(seance(14, 'poussee'), 14, 4)).toBe(60);
    expect(dureeEstimee(seance(1, 'haut-du-corps'), 1, 4)).toBe(45);
    expect(dureeEstimee(seance(5, 'haut-du-corps'), 5, 4)).toBe(65);
    expect(dureeEstimee(seance(14, 'tirage'), 14, 4)).toBe(65);
    expect(dureeEstimee(seance(14, 'bonus'), 14, 4)).toBe(45);
    expect(dureeEstimee(seance(14, 'fessiers-a'), 14, 4)).toBe(60);
    expect(texteDuree(50)).toBe('≈ 50 min');
    expect(texteDuree(70)).toBe('≈ 1 h 10');
  });

  it('zones de la séance, dans leur ordre', () => {
    expect(zonesDeLaSeance(seance(1, 'fessiers-a'))).toEqual(['fessiers']);
    expect(zonesDeLaSeance(seance(5, 'fessiers-a'))).toContain('bras');
  });

  it('textes des répétitions', () => {
    expect(texteCible('rdl-halteres', 10)).toBe('10 reps');
    expect(texteCible('step-up-banc-bas', 10)).toBe('10 par jambe');
    expect(texteCible('planche', 30)).toBe('30 s');
  });

  it('couleurs du récap : priorités, éclaircies si la semaine est moins faite', () => {
    expect(niveauRecap('fessiers', 16, 16)).toBe(0);
    expect(niveauRecap('pecs', 2, 2)).toBe(3);
    expect(niveauRecap('dos', 4, 4)).toBe(1);
    expect(niveauRecap('fessiers', 8, 16)).toBe(1);
    expect(niveauRecap('bras' as never, 0, 6)).toBe(3);
    expect(niveauRecap('epaules', 6, 4)).toBe(1);
  });

  it('récap de la semaine 2 faite en entier : comme la maquette « Mon corps »', () => {
    const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-20');
    const r = recapDeLaSemaine(a, '2026-12-20');
    expect(r.semaine).toBe(2);
    expect(r.niveaux.fessiers).toBe(0);
    expect(r.niveaux.dos).toBe(1);
    expect(r.niveaux.biceps).toBe(1);
    expect(r.niveaux.epaules).toBe(2);
    expect(r.niveaux.abdos).toBe(2);
    expect(r.niveaux.pecs).toBe(3);
    expect(semaineReelle(a, '2026-12-20').semaineProgramme).toBe(2);
  });

  it('les 175 citations, une par jour', () => {
    expect(CITATIONS).toHaveLength(175);
    expect(citation(1)).toBe("Aujourd'hui, tu commences. C'est déjà énorme.");
    expect(citation(175)).toBe('Vingt-cinq semaines. Biche InShape, mission accomplie.');
    expect(new Set(CITATIONS).size).toBe(175);
  });
});

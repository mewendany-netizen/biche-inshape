/** Données de départ communes à tous les tests (jour 1, semaine 13, 12 mois…). */
import { regle } from '../src/moteur/bibliotheque';
import { commencerEssai } from '../src/moteur/essai';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { type Film, debutExo, nouveauFilm } from '../src/moteur/film';
import { planDeLaSemaine } from '../src/moteur/plan';
import { preparer, terminer } from '../src/moteur/preparation';
import { type Reponse, type Ressenti, estTermine, serieCourante, valider } from '../src/moteur/progression';
import { type DateISO, ajouterJours } from '../src/moteur/rythme';
import { seanceEnPlus } from '../src/moteur/seanceEnPlus';
import type { Seance } from '../src/moteur/seances';
import { semaineReelle } from '../src/moteur/semaine';

export function faire(app: EtatApp, date: DateISO, s: Seance, ressenti: Ressenti = 'bien', rep: Reponse = '2-4', enPlus = false): EtatApp {
  const semaine = semaineReelle(app, date).semaineProgramme;
  const p = preparer(app, s, semaine, date);
  const deroulements = p.exos.map((x) => {
    let d = x.deroulement;
    const r = regle(x.item.exo, semaine);
    while (!estTermine(d)) {
      const sc = serieCourante(d);
      d = valider(d, r, app.materiel, sc?.question ? rep : null);
    }
    return d;
  });
  return terminer(app, p, { deroulements, ressenti, avis: p.exos.map(() => 'bien'), enPlus, dureeMin: 46 }, date);
}

/** Fait les séances prévues de chaque jour, de `du` à `au` inclus. */
export function fairePlan(app: EtatApp, du: DateISO, au: DateISO, ressenti: Ressenti = 'bien'): EtatApp {
  let a = app;
  for (let d = du; d <= au; d = ajouterJours(d, 1)) {
    for (const p of planDeLaSemaine(a, d))
      if (p.date === d && p.statut === 'aujourdhui' && !p.seance.facultative) a = faire(a, d, p.seance, ressenti);
  }
  return a;
}

/** Une séance en cours, arrêtée sur la première série du 1er exercice (sauf `etape`). */
function enSeance(app: EtatApp, date: DateISO, etape?: (f: Film) => Film, id?: string): string {
  const plan = planDeLaSemaine(app, date);
  const s = (id ? plan.find((p) => p.seance.id === id) : plan.find((p) => p.date === date))?.seance ?? plan[0]!.seance;
  const f = nouveauFilm(app, s, semaineReelle(app, date).semaineProgramme, date, Date.parse(`${date}T18:00:00`));
  const g = { ...f, etape: debutExo(f, 0) };
  return JSON.stringify(etape ? etape(g) : { ...g, etape: { t: 'serie', exo: 0 } });
}

const dernierExo = (f: Film): Film => ({ ...f, etape: debutExo(f, f.preparee.exos.length - 1) });

const essaiDeDecembre = (): EtatApp => fairePlan(commencerEssai(nouvelleApp('2026-12-07'), '2026-11-30'), '2026-11-30', '2026-12-01');

export const SCENARIOS: Record<string, { date: DateISO; etat: () => EtatApp; film?: (a: EtatApp) => string; essai?: () => EtatApp }> = {
  // Semaine d'essai (avant le vrai départ du lundi 7 déc.), puis fin de l'essai le jour du départ
  'essai-en-cours': { date: '2026-12-02', etat: () => nouvelleApp('2026-12-07'), essai: essaiDeDecembre },
  'essai-fini': { date: '2026-12-07', etat: () => nouvelleApp('2026-12-07'), essai: essaiDeDecembre },
  // Jour 1 sans données (le programme commence lundi)
  'jour-1': { date: '2026-12-07', etat: () => nouvelleApp('2026-12-07') },
  'avant-depart': { date: '2026-12-03', etat: () => nouvelleApp('2026-12-07') },
  // Comme les maquettes : départ lundi 7 déc., semaine 2, mercredi 16 déc. (séance Haut du corps)
  'semaine-2-mercredi': {
    date: '2026-12-16',
    etat: () => {
      let a = nouvelleApp('2026-12-07');
      a = fairePlan(a, '2026-12-07', '2026-12-15');
      a = {
        ...a,
        poids: [
          { date: '2026-12-07', g: 60000 },
          { date: '2026-12-10', g: 60300 },
          { date: '2026-12-14', g: 60200 },
        ],
        notes: [
          { id: 2, date: '2026-12-14', texte: 'Hip thrust : mettre le coussin plus haut sur la barre.' },
          { id: 1, date: '2026-12-11', texte: 'Machine à tirage n° 4, siège sur 5.' },
        ],
        derniereCopie: '2026-12-13',
      };
      return a;
    },
  },
  'semaine-2-jeudi-repos': {
    date: '2026-12-17',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-16'),
  },
  // Séance manquée : vendredi pas fait, on est samedi
  'seance-manquee': {
    date: '2026-12-19',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-17'),
  },
  'en-seance': {
    date: '2026-12-16',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-15'),
    film: (a) => enSeance(a, '2026-12-16'),
  },
  'en-seance-test': {
    date: '2026-12-07',
    etat: () => nouvelleApp('2026-12-07'),
    film: (a) => enSeance(a, '2026-12-07'),
  },
  // Jambes, de temps en temps : le dernier exercice de la séance
  'en-seance-leg-extension': {
    date: '2026-12-28',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-27'),
    film: (a) => enSeance(a, '2026-12-28', dernierExo),
  },
  'en-seance-mollets': {
    date: '2027-01-08',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2027-01-07'),
    film: (a) => enSeance(a, '2027-01-08', dernierExo),
  },
  'en-seance-leg-curl': {
    date: '2027-01-15',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2027-01-14'),
    film: (a) => enSeance(a, '2027-01-15', dernierExo),
  },
  // Cas extrêmes : charge à virgule (2 × 22,5 kg), nom d'exercice le plus long
  'charges-lourdes': {
    date: '2027-03-24',
    etat: () => {
      let a = fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2027-03-23');
      for (const [id, e] of Object.entries(a.etats)) {
        if (e.charge.type === 'halteres' && e.charge.nb === 2)
          a = { ...a, etats: { ...a.etats, [id]: { ...e, charge: { ...e.charge, g: 22500 } } } };
        if (e.charge.type === 'barre') a = { ...a, etats: { ...a.etats, [id]: { ...e, charge: { ...e.charge, parCote: 21250 } } } };
      }
      return { ...a, materiel: { ...a.materiel, halteres: [...a.materiel.halteres, 22500], plusPetitDisque: 1250 } };
    },
    film: (a) => enSeance(a, '2027-03-24', undefined, 'fessiers-a'),
  },
  'charges-lourdes-barre': {
    date: '2027-03-24',
    etat: () => SCENARIOS['charges-lourdes']!.etat(),
    film: (a) =>
      enSeance(
        a,
        '2027-03-24',
        (f) => ({ ...f, etape: { t: 'serie', exo: f.preparee.exos.findIndex((x) => x.item.exo === 'hip-thrust-barre') } }),
        'fessiers-a',
      ),
  },
  // Nom d'exercice le plus long (cycle 2, superset de la séance Tirage)
  'nom-long': {
    date: '2027-03-08',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2027-03-07'),
    film: (a) =>
      enSeance(
        a,
        '2027-03-08',
        (f) => ({ ...f, etape: { t: 'serie', exo: f.preparee.exos.findIndex((x) => x.item.exo === 'extension-haltere-assise') } }),
        'tirage',
      ),
  },
  // Chrono de repos à 10:00
  'repos-10-min': {
    date: '2026-12-16',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-15'),
    film: (a) => enSeance(a, '2026-12-16', (f) => ({ ...f, etape: { t: 'repos', duree: 600, apres: { t: 'serie', exo: 0 } } })),
  },
  // Plusieurs semaines sans séance : reprise légère
  'pause-5-semaines': {
    date: '2027-01-25',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2026-12-20'),
  },
  // Semaine 13 : bilan
  'semaine-13': {
    date: '2027-03-01',
    etat: () => fairePlan(nouvelleApp('2026-12-07'), '2026-12-07', '2027-02-28'),
  },
  // 12 mois de données, programme fait à son rythme (semaines vides, séances en plus)
  '12-mois': {
    date: '2027-12-06',
    etat: () => {
      let a = nouvelleApp('2026-12-07');
      for (let l = '2026-12-07'; l < '2027-12-06'; l = ajouterJours(l, 7)) {
        const n = Number(l.slice(8)) % 5;
        if (n === 0) continue; // semaine sans séance
        a = fairePlan(a, l, ajouterJours(l, 6), n === 3 ? 'dur' : 'bien');
        if (n === 2) a = faire(a, ajouterJours(l, 6), seanceEnPlus(a, ajouterJours(l, 6), 'bras'), 'facile', '2-4', true);
      }
      return a;
    },
  },
};

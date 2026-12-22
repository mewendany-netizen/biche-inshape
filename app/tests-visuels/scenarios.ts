/**
 * Données de test pour les captures d'écran : des parcours faits avec le vrai moteur (séances validées série par
 * série). Usage : npx tsx tests-visuels/scenarios.ts <dossier> → un fichier JSON par scénario.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { planDeLaSemaine, seanceEnPlus } from '../src/moteur/actions';
import { type EtatApp, nouvelleApp, preparer, semaineReelle, terminer } from '../src/moteur/app';
import { regle } from '../src/moteur/bibliotheque';
import { type Reponse, type Ressenti, estTermine, serieCourante, valider } from '../src/moteur/progression';
import { type DateISO, ajouterJours } from '../src/moteur/rythme';
import { ecrireFichier } from '../src/stockage/donnees';
import type { Seance } from '../src/moteur/programme';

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
    for (const p of planDeLaSemaine(a, d)) if (p.date === d && p.statut === 'aujourdhui' && !p.seance.facultative) a = faire(a, d, p.seance, ressenti);
  }
  return a;
}

export const SCENARIOS: Record<string, { date: DateISO; etat: () => EtatApp }> = {
  // Jour 1 sans données (le programme commence lundi)
  'jour-1': { date: '2026-12-07', etat: () => nouvelleApp('2026-12-07') },
  'avant-depart': { date: '2026-12-03', etat: () => nouvelleApp('2026-12-07') },
  // Comme les maquettes : départ lundi 7 déc., semaine 2, mercredi 16 déc. (séance Haut du corps)
  'semaine-2-mercredi': {
    date: '2026-12-16',
    etat: () => {
      let a = nouvelleApp('2026-12-07');
      a = fairePlan(a, '2026-12-07', '2026-12-15');
      a = { ...a, poids: [{ date: '2026-12-07', g: 45000 }, { date: '2026-12-10', g: 45300 }, { date: '2026-12-14', g: 45200 }], notes: [{ id: 2, date: '2026-12-14', texte: 'Hip thrust : mettre le coussin plus haut sur la barre.' }, { id: 1, date: '2026-12-11', texte: 'Machine à tirage n° 4, siège sur 5.' }], derniereCopie: '2026-12-13' };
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

if (process.argv[1]?.endsWith('scenarios.ts')) {
  const dossier = process.argv[2] ?? 'tests-visuels/donnees';
  mkdirSync(dossier, { recursive: true });
  for (const [nom, s] of Object.entries(SCENARIOS)) {
    writeFileSync(join(dossier, `${nom}.json`), JSON.stringify({ date: s.date, fichier: ecrireFichier(s.etat(), new Date('2026-12-01T00:00:00Z')) }));
    console.log(nom);
  }
}

/**
 * Vérifie que des données lues (téléphone ou fichier importé) ont bien la forme attendue par l'app.
 * Sans cela, un fichier abîmé remplacerait les bonnes données et l'app ne s'ouvrirait plus.
 */
import type { EtatApp } from '../moteur/app';
import { EXERCICES } from '../moteur/bibliotheque';
import type { Film } from '../moteur/film';

type Objet = Record<string, unknown>;
type Test = (x: unknown) => boolean;

const EXOS: ReadonlySet<unknown> = new Set(EXERCICES.map((e) => e.id));

const objet = (x: unknown): x is Objet => typeof x === 'object' && x !== null && !Array.isArray(x);
const nombre: Test = (x) => typeof x === 'number' && Number.isFinite(x);
const texte: Test = (x) => typeof x === 'string';
const booleen: Test = (x) => typeof x === 'boolean';
const exo: Test = (x) => EXOS.has(x);
const ou = (...tests: Test[]): Test => (x) => tests.some((t) => t(x));
const vide: Test = (x) => x === null || x === undefined;
const parmi = (...l: unknown[]): Test => (x) => l.includes(x);
const liste = (t: Test): Test => (x) => Array.isArray(x) && x.every(t);
const table = (cle: Test, t: Test): Test => (x) => objet(x) && Object.entries(x).every(([k, v]) => cle(k) && t(v));
const forme = (champs: Record<string, Test>): Test => (x) => objet(x) && Object.entries(champs).every(([k, t]) => t(x[k]));

/** Un vrai jour du calendrier, « AAAA-MM-JJ » (le 31 février est refusé). */
export const estDate: Test = (x) => {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
  const d = new Date(`${x}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === x;
};

const lest = forme({ nb: parmi(1, 2), g: nombre });
const charge = ou(
  forme({ type: parmi('halteres'), nb: parmi(1, 2), g: nombre }),
  forme({ type: parmi('barre'), barre: parmi('droite', 'ez'), parCote: nombre }),
  forme({ type: parmi('disques'), machine: texte, parCote: nombre }),
  forme({ type: parmi('crans'), machine: texte, cran: nombre }),
  forme({ type: parmi('corps'), lest: ou(parmi(null), lest) }),
  forme({ type: parmi('elastique'), niveau: nombre }),
  forme({ type: parmi('liste'), g: nombre }),
);
const phase = ou(
  forme({ nom: parmi('calibrage'), prochaine: ou(vide, charge) }),
  forme({ nom: parmi('normal', 'depassement') }),
  forme({ nom: parmi('montee'), nouvelle: charge, series: nombre }),
  forme({ nom: parmi('retour'), nouvelle: charge, seancesFaites: nombre }),
);
const serie = forme({ charge, cible: nombre });
const avis = parmi(null, 'trop facile', 'bien', 'trop dur');
const ressenti = parmi(null, 'facile', 'bien', 'dur');
const seance = parmi('fessiers-a', 'fessiers-b', 'haut-du-corps', 'tirage', 'poussee', 'bonus', 'en-plus');
const zones = liste(parmi('fessiers', 'bras', 'dos', 'epaules', 'abdos', 'pecs'));

/** Ce que l'app attend de chaque champ, avec le nom montré si ça ne va pas. */
const CHAMPS: { [K in keyof Required<EtatApp>]: [string, Test] } = {
  depart: ['date de départ', estDate],
  premierJour: ['premier jour', ou(vide, estDate)],
  materiel: [
    'matériel',
    forme({
      halteres: (x) => liste(nombre)(x) && (x as number[]).some((g) => g > 0),
      plusPetitDisque: parmi(1250, 2500, 5000),
      barres: forme({ droite: ou(vide, nombre), ez: ou(vide, nombre) }),
      machines: table(texte, forme({ type: parmi('crans', 'disques'), vide: ou(vide, nombre) })),
    }),
  ],
  formules: ['nombre de séances', liste(forme({ lundi: estDate, formule: parmi(3, 4) }))],
  etats: ['charges', table(exo, forme({ charge, cible: nombre, phase }))],
  indisponibles: ['exercices indisponibles', liste(exo)],
  zonesBilan: ['bilan', zones],
  plancheSansGene: ['planche', booleen],
  semainesLegeres: ['semaines légères', liste(estDate)],
  journal: [
    'séances',
    liste(
      forme({
        date: estDate,
        semaine: nombre,
        seance,
        ressenti,
        dureeMin: ou(vide, nombre),
        exos: liste(forme({ exo, prevues: nombre, faites: nombre, series: liste(serie), avis })),
      }),
    ),
  ],
  joursDeSalle: ['jours de salle', liste(parmi(0, 1, 2, 3, 4, 5, 6))],
  decisions: ['séances décalées', liste(forme({ lundi: estDate, seance, date: ou(parmi(null), estDate) }))],
  remplacerOuvert: ['remplacements', table(texte, nombre)],
  poids: ['poids', liste(forme({ date: estDate, g: nombre }))],
  notes: ['notes', liste(forme({ id: nombre, date: estDate, texte }))],
  derniereCopie: ['dernière copie', ou(vide, estDate)],
};

/** Lève une erreur claire si une partie des données est abîmée. */
export function verifierEtat(e: EtatApp): void {
  for (const [champ, [nom, test]] of Object.entries(CHAMPS)) {
    if (!test(e[champ as keyof EtatApp])) throw new Error(`Cette sauvegarde est abîmée (${nom}). Essaie avec une autre copie.`);
  }
}

const deroulement = forme({ contexte: objet, calibrage: booleen, series: liste(serie), total: nombre, reponses: liste(ou(texte, vide)) });
const exoPrepare = forme({
  item: forme({ exo, illustration: texte, series: nombre }),
  emplacement: texte,
  deroulement,
  approche: liste(charge),
  dropset: ou(vide, charge),
  repos: nombre,
});
const ETAPES_D_UN_EXO = ['finisher', 'approche', 'serie', 'question', 'dropset'];

/** La séance en cours gardée dans le téléphone est-elle utilisable (même version de l'app, rien d'abîmé) ? */
export function filmUtilisable(x: unknown): x is Film {
  const bonneForme = forme({
    date: estDate,
    debut: nombre,
    preparee: forme({ semaine: nombre, seance: forme({ id: seance, nom: texte, blocs: liste(forme({ emplacement: texte, items: Array.isArray })), ajustements: liste(texte) }), exos: liste(exoPrepare) }),
    deroulements: liste(deroulement),
    passes: liste(booleen),
    avis: liste(avis),
    ressenti,
    etape: forme({ t: texte }),
  });
  if (!bonneForme(x)) return false;
  const f = x as Film;
  const n = f.preparee.exos.length;
  if (f.deroulements.length !== n || f.passes.length !== n || f.avis.length !== n) return false;
  const etape = f.etape.t === 'repos' ? f.etape.apres : f.etape;
  if (!objet(etape)) return false;
  return !ETAPES_D_UN_EXO.includes(etape.t) || f.preparee.exos[(etape as { exo: number }).exo] !== undefined;
}

/**
 * Les charges réelles : seules des charges qui existent dans le matériel d'Yléna sont proposées.
 * Cahier des charges, onglet Semaine type : « Un pas de charge », « Presse, barre et vrais poids »,
 * « Plus petite charge et arrondis ».
 */
import {
  type Grammes,
  type Materiel,
  listeHalteres,
  poidsBarre,
  reglageMachine,
  videMachine,
} from './materiel';

/** Le matériel d'un exercice (donnée de la bibliothèque). */
export type Equipement =
  /** Haltères : `nb` haltères du même poids ; `depart` = poids d'un haltère au départ. */
  | { type: 'halteres'; nb: 1 | 2; depart: Grammes }
  /** Barre chargée de paires de disques. */
  | { type: 'barre'; barre: 'droite' | 'ez' }
  /** Machine ou poulie : à crans ou à disques selon « Mon matériel ». */
  | { type: 'machine'; machine: string }
  /** Poids du corps, puis lest d'haltères (`lestInitial` = première charge ajoutée de la bibliothèque). */
  | { type: 'corps'; lestInitial: { nb: 1 | 2; g: Grammes } | null }
  /** Élastique d'assistance (tractions) : du plus épais (niveau 0) au plus fin. */
  | { type: 'elastique' }
  /** Liste fixe de charges (exemple : planche lestée, disque de 2,5 kg puis 5 kg). */
  | { type: 'liste'; valeurs: Grammes[] };

/** Une charge proposée à Yléna. */
export type Charge =
  | { type: 'halteres'; nb: 1 | 2; g: Grammes }
  | { type: 'barre'; barre: 'droite' | 'ez'; parCote: Grammes }
  | { type: 'disques'; machine: string; parCote: Grammes }
  | { type: 'crans'; machine: string; cran: number }
  | { type: 'corps'; lest: { nb: 1 | 2; g: Grammes } | null }
  | { type: 'elastique'; niveau: number }
  | { type: 'liste'; g: Grammes };

/** Taille d'un pas : ≤ 10 %, de 10 à 25 %, plus de 25 % (règle « Hausse de charge »). */
export type CategoriePas = 'petit' | 'moyen' | 'gros';

function plusGrandInferieurOuEgal(liste: Grammes[], g: Grammes): Grammes | undefined {
  let r: Grammes | undefined;
  for (const x of liste) if (x <= g) r = x;
  return r;
}

/** Arrondit un haltère au poids existant juste en dessous ; à défaut, le plus léger disponible. */
function halterePossible(m: Materiel, g: Grammes): Grammes {
  const liste = listeHalteres(m);
  if (liste.length === 0) throw new Error('« Mes haltères » est vide');
  return plusGrandInferieurOuEgal(liste, g) ?? (liste[0] as Grammes);
}

/** Arrondit une charge par côté au multiple du plus petit disque juste en dessous. */
function parCotePossible(m: Materiel, parCote: Grammes): Grammes {
  const d = m.plusPetitDisque;
  return Math.max(0, Math.floor(parCote / d) * d);
}

/** Charge de départ d'un exercice (bibliothèque), toujours réelle. */
export function chargeDepart(eq: Equipement, m: Materiel): Charge {
  switch (eq.type) {
    case 'halteres':
      return { type: 'halteres', nb: eq.nb, g: halterePossible(m, eq.depart) };
    case 'barre':
      return { type: 'barre', barre: eq.barre, parCote: 0 };
    case 'machine':
      return reglageMachine(m, eq.machine).type === 'disques'
        ? { type: 'disques', machine: eq.machine, parCote: 0 }
        : { type: 'crans', machine: eq.machine, cran: 1 };
    case 'corps':
      return { type: 'corps', lest: null };
    case 'elastique':
      return { type: 'elastique', niveau: 0 };
    case 'liste': {
      const v = [...eq.valeurs].sort((a, b) => a - b)[0];
      if (v === undefined) throw new Error('liste de charges vide');
      return { type: 'liste', g: v };
    }
  }
}

/**
 * Remet une charge sur du matériel réel après un changement de réglage : « une charge qui n'existe plus
 * est arrondie à la plus proche en dessous ». Si le type de charge ne correspond plus au matériel
 * (machine passée de « à crans » à « à disques », ou l'inverse), l'exercice repart de sa charge de départ
 * et doit refaire sa séance test.
 */
export function normaliser(c: Charge, eq: Equipement, m: Materiel): { charge: Charge; recalibrer: boolean } {
  const depart = () => ({ charge: chargeDepart(eq, m), recalibrer: true });
  switch (eq.type) {
    case 'halteres':
      if (c.type !== 'halteres') return depart();
      return { charge: { type: 'halteres', nb: eq.nb, g: halterePossible(m, c.g) }, recalibrer: false };
    case 'barre':
      if (c.type !== 'barre' || c.barre !== eq.barre) return depart();
      return { charge: { ...c, parCote: parCotePossible(m, c.parCote) }, recalibrer: false };
    case 'machine': {
      const type = reglageMachine(m, eq.machine).type;
      if (type === 'disques') {
        if (c.type !== 'disques' || c.machine !== eq.machine) return depart();
        return { charge: { ...c, parCote: parCotePossible(m, c.parCote) }, recalibrer: false };
      }
      if (c.type !== 'crans' || c.machine !== eq.machine) return depart();
      return { charge: { ...c, cran: Math.max(1, Math.floor(c.cran)) }, recalibrer: false };
    }
    case 'corps':
      if (c.type !== 'corps') return depart();
      if (c.lest === null) return { charge: c, recalibrer: false };
      return { charge: { type: 'corps', lest: { nb: c.lest.nb, g: halterePossible(m, c.lest.g) } }, recalibrer: false };
    case 'elastique':
      if (c.type !== 'elastique') return depart();
      return { charge: { type: 'elastique', niveau: Math.max(0, Math.floor(c.niveau)) }, recalibrer: false };
    case 'liste': {
      if (c.type !== 'liste') return depart();
      const v = [...eq.valeurs].sort((a, b) => a - b);
      const g = plusGrandInferieurOuEgal(v, c.g) ?? (v[0] as Grammes);
      return { charge: { type: 'liste', g }, recalibrer: false };
    }
  }
}

/**
 * Grandeur qui sert à mesurer la taille d'un pas en %. Barre : charge totale (barre comprise).
 * Machine à disques : poids à vide compris. Haltères : poids d'un haltère. Crans : numéro du cran
 * (passer du cran n au cran n + 1 compte comme +1/n).
 */
export function mesure(c: Charge, m: Materiel): number {
  switch (c.type) {
    case 'halteres':
      return c.g;
    case 'barre':
      return poidsBarre(m, c.barre) + 2 * c.parCote;
    case 'disques':
      return videMachine(m, c.machine) + 2 * c.parCote;
    case 'crans':
      return c.cran;
    case 'corps':
      return c.lest ? c.lest.g : 0;
    case 'elastique':
      return c.niveau;
    case 'liste':
      return c.g;
  }
}

/** Charge réelle juste au-dessus (un pas), ou `null` s'il n'y en a pas. */
export function suivante(c: Charge, eq: Equipement, m: Materiel): Charge | null {
  switch (c.type) {
    case 'halteres': {
      const n = listeHalteres(m).find((x) => x > c.g);
      return n === undefined ? null : { ...c, g: n };
    }
    case 'barre':
    case 'disques':
      return { ...c, parCote: c.parCote + m.plusPetitDisque };
    case 'crans':
      return { ...c, cran: c.cran + 1 };
    case 'corps': {
      if (c.lest === null) {
        if (eq.type !== 'corps' || eq.lestInitial === null) return null;
        return { type: 'corps', lest: { nb: eq.lestInitial.nb, g: halterePossible(m, eq.lestInitial.g) } };
      }
      const n = listeHalteres(m).find((x) => x > (c.lest as { g: Grammes }).g);
      return n === undefined ? null : { type: 'corps', lest: { nb: c.lest.nb, g: n } };
    }
    case 'elastique':
      return { type: 'elastique', niveau: c.niveau + 1 };
    case 'liste': {
      if (eq.type !== 'liste') return null;
      const n = [...eq.valeurs].sort((a, b) => a - b).find((x) => x > c.g);
      return n === undefined ? null : { type: 'liste', g: n };
    }
  }
}

/** Charge réelle juste en dessous (un pas), ou `null` si c'est déjà la plus petite. */
export function precedente(c: Charge, eq: Equipement, m: Materiel): Charge | null {
  switch (c.type) {
    case 'halteres': {
      const avant = listeHalteres(m).filter((x) => x < c.g);
      const p = avant[avant.length - 1];
      return p === undefined ? null : { ...c, g: p };
    }
    case 'barre':
    case 'disques': {
      const p = parCotePossible(m, c.parCote - 1);
      return c.parCote <= 0 ? null : { ...c, parCote: p };
    }
    case 'crans':
      return c.cran <= 1 ? null : { ...c, cran: c.cran - 1 };
    case 'corps': {
      if (c.lest === null) return null;
      const avant = listeHalteres(m).filter((x) => x < (c.lest as { g: Grammes }).g);
      const p = avant[avant.length - 1];
      return { type: 'corps', lest: p === undefined ? null : { nb: c.lest.nb, g: p } };
    }
    case 'elastique':
      return c.niveau <= 0 ? null : { type: 'elastique', niveau: c.niveau - 1 };
    case 'liste': {
      if (eq.type !== 'liste') return null;
      const avant = [...eq.valeurs].sort((a, b) => a - b).filter((x) => x < c.g);
      const p = avant[avant.length - 1];
      return p === undefined ? null : { type: 'liste', g: p };
    }
  }
}

/** Monte de `n` pas (s'arrête au dernier pas possible). */
export function monter(c: Charge, n: number, eq: Equipement, m: Materiel): Charge {
  let r = c;
  for (let i = 0; i < n; i++) {
    const s = suivante(r, eq, m);
    if (s === null) break;
    r = s;
  }
  return r;
}

/**
 * Taille du pas de `c` vers `vers`, en 3 catégories, calculée en nombres entiers.
 * La première charge ajoutée à un exercice au poids du corps compte comme un pas de moins de 10 %.
 */
export function categoriePas(c: Charge, vers: Charge, m: Materiel): CategoriePas {
  if (c.type === 'corps' && c.lest === null) return 'petit';
  const a = mesure(c, m);
  const b = mesure(vers, m);
  const diff = b - a;
  if (a <= 0) return 'gros';
  if (diff * 100 <= 10 * a) return 'petit';
  if (diff * 100 <= 25 * a) return 'moyen';
  return 'gros';
}

export function egales(a: Charge, b: Charge): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Baisse en pourcentage (−10 % en semaine 13, en semaine légère ou après un plateau ; −30 % pour un
 * dropset), arrondie au pas juste en dessous.
 * Renvoie `null` si la baisse est impossible : déjà à la plus petite charge, ou l'arrondi ne change rien.
 * Avec `gardeFou` (baisses de 10 %) : si l'arrondi fait baisser de plus de 20 %, la baisse est refusée
 * (`null`) : la charge reste et les répétitions baissent de 2.
 */
export function baisserPourcent(
  c: Charge,
  pourcent: number,
  eq: Equipement,
  m: Materiel,
  gardeFou: boolean,
): Charge | null {
  if (c.type === 'elastique') return null; // un élastique plus épais n'est pas une baisse en %
  const depart = mesure(c, m);
  // cible = depart × (100 − pourcent) / 100, comparée en entiers : mesure × 100 ≤ depart × (100 − pourcent)
  let r: Charge | null = precedente(c, eq, m);
  while (r !== null && mesure(r, m) * 100 > depart * (100 - pourcent)) r = precedente(r, eq, m);
  if (r === null) return null;
  if (gardeFou && mesure(r, m) * 100 < depart * 80) return null;
  return r;
}

/** Charge d'une série d'approche (environ 40 %, 60 % ou 80 % de la charge de travail). */
export function chargeApproche(c: Charge, pourcent: number, eq: Equipement, m: Materiel): Charge {
  if (c.type === 'elastique') return c;
  const cible = mesure(c, m) * pourcent; // comparée à mesure × 100
  let r: Charge = c;
  for (;;) {
    if (mesure(r, m) * 100 <= cible) return r;
    const p = precedente(r, eq, m);
    if (p === null) return r; // la plus légère possible
    r = p;
  }
}

/** Dropset : environ −30 %, arrondi en dessous. `null` = pas de charge plus légère, le dropset est sauté. */
export function dropset(c: Charge, eq: Equipement, m: Materiel): Charge | null {
  return baisserPourcent(c, 30, eq, m, false);
}

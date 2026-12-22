/**
 * Les données d'Yléna sur le téléphone : format versionné, migrations, export et import.
 * Cahier des charges, onglet principal, « Format technique » : sauvegarde automatique à chaque action, données
 * seulement dans le téléphone, Exporter / Importer, chaque version sait lire les données des versions précédentes.
 */
import { type EtatApp, nouvelleApp } from '../moteur/app';
import { materielParDefaut } from '../moteur/materiel';
import { estDate, verifierEtat } from './verification';

/** Version actuelle du format des données. À augmenter à chaque changement de forme, avec sa migration. */
export const VERSION_DONNEES = 1;

export interface Fichier {
  app: 'biche-inshape';
  version: number;
  /** Date et heure de l'enregistrement (ISO). */
  enregistre: string;
  etat: EtatApp;
}

type Brut = Record<string, unknown>;

/**
 * Migrations : `MIGRATIONS[v]` transforme des données de la version `v` en version `v + 1`.
 * Version 0 : forme d'avant le 22/12 (une seule formule `formule`, sans jours de salle, décisions, notes…).
 */
const MIGRATIONS: Record<number, (e: Brut) => Brut> = {
  0: (e) => {
    const { formule, ...reste } = e as Brut & { formule?: unknown };
    const formules = formule === 3 ? [{ lundi: (e.depart as string) ?? '1970-01-05', formule: 3 }] : [];
    return { ...reste, formules };
  },
};

function estObjet(x: unknown): x is Brut {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/** Complète un état avec les valeurs par défaut des champs absents (données anciennes ou partielles). */
function completer(e: Brut): EtatApp {
  if (!estDate(e.depart)) throw new Error('Cette sauvegarde est abîmée (date de départ). Essaie avec une autre copie.');
  const depart = e.depart as string;
  const base = nouvelleApp(depart);
  const m = e.materiel === undefined ? base.materiel : estObjet(e.materiel) ? { ...materielParDefaut(), ...e.materiel } : e.materiel;
  return { ...base, ...(e as Partial<EtatApp>), depart, materiel: m as EtatApp['materiel'] };
}

/** Lit des données enregistrées (ou importées), de n'importe quelle version connue, et les met à la version actuelle. */
export function lireFichier(texte: string): EtatApp {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    throw new Error("Ce fichier n'est pas une sauvegarde Biche InShape.");
  }
  if (!estObjet(brut) || brut.app !== 'biche-inshape' || !estObjet(brut.etat) || typeof brut.version !== 'number') {
    throw new Error("Ce fichier n'est pas une sauvegarde Biche InShape.");
  }
  if (brut.version > VERSION_DONNEES) throw new Error("Cette sauvegarde vient d'une version plus récente de l'app. Ouvre l'app avec internet pour la mettre à jour.");
  let e: Brut = brut.etat;
  for (let v = brut.version; v < VERSION_DONNEES; v++) {
    const migrer = MIGRATIONS[v];
    if (!migrer) throw new Error(`migration manquante depuis la version ${v}`);
    e = migrer(e);
  }
  const etat = completer(e);
  verifierEtat(etat);
  return etat;
}

export function ecrireFichier(etat: EtatApp, maintenant: Date = new Date()): string {
  const f: Fichier = { app: 'biche-inshape', version: VERSION_DONNEES, enregistre: maintenant.toISOString(), etat };
  return JSON.stringify(f);
}

/** Nom du fichier exporté : « biche-inshape-sauvegarde-2027-01-04.json ». */
export function nomExport(aujourdhui: string): string {
  return `biche-inshape-sauvegarde-${aujourdhui}.json`;
}

/** Bouton « Exporter » : le fichier à ranger dans Fichiers ou iCloud, et l'état qui retient la date de la copie. */
export function exporter(etat: EtatApp, aujourdhui: string, maintenant: Date = new Date()): { nom: string; texte: string; etat: EtatApp } {
  const apres = { ...etat, derniereCopie: aujourdhui };
  return { nom: nomExport(aujourdhui), texte: ecrireFichier(apres, maintenant), etat: apres };
}

/** Bouton « Importer » : récupère tout (le fichier est vérifié avant de remplacer quoi que ce soit). */
export function importer(texte: string): EtatApp {
  return lireFichier(texte);
}

/** Rappel discret de sauvegarde : chaque dimanche. */
export function rappelSauvegarde(aujourdhui: string): boolean {
  const [a, m, j] = aujourdhui.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(a, m - 1, j)).getUTCDay() === 0;
}

/** Les données d'Yléna : leur forme, une app vierge, l'état d'un exercice, les séances faites. */
import { type Zone, regle } from './bibliotheque';
import { JOURS_DE_SALLE_DEFAUT } from './calendrier';
import type { Charge } from './charges';
import { type Materiel, materielParDefaut } from './materiel';
import { type Avis, type EtatExo, type Ressenti, nouvelEtat } from './progression';
import { type DateISO, ajouterJours } from './rythme';
import type { Formule, IdSeance } from './seances';

export interface ExoJournal {
  exo: string;
  emplacement: string;
  /** Séries prévues (comptées) et séries faites. */
  prevues: number;
  faites: number;
  series: { charge: Charge; cible: number }[];
  avis: Avis;
}

export interface EntreeJournal {
  date: DateISO;
  semaine: number;
  seance: IdSeance;
  /** Séance en plus (demandée par Yléna). */
  enPlus: boolean;
  allegee: boolean;
  ressenti: Ressenti | null;
  exos: ExoJournal[];
  /** Durée réelle en minutes (écran « Séance passée »). Absente dans les données plus anciennes. */
  dureeMin?: number | null;
}

export interface EtatApp {
  /** Date de départ du programme. */
  depart: DateISO;
  /** Semaine d'essai commencée en cours de semaine : rien n'est prévu avant ce jour. Sinon, c'est la date de départ. */
  premierJour?: DateISO;
  materiel: Materiel;
  /**
   * « Séances dès la semaine 14 » : chaque choix prend effet le lundi suivant (la semaine en cours reste telle
   * quelle). Par défaut : 4 + bonus.
   */
  formules: { lundi: DateISO; formule: Formule }[];
  etats: Record<string, EtatExo>;
  indisponibles: string[];
  /** Questionnaire de la semaine 13. */
  zonesBilan: Zone[];
  /** Réponse : aucune gêne au bas-ventre pendant la planche (critère du roll-out). */
  plancheSansGene: boolean;
  /** Lundis des semaines légères acceptées. */
  semainesLegeres: DateISO[];
  /** Séances passées, figées comme un journal. */
  journal: EntreeJournal[];
  /** Jours de salle (0 = lundi … 6 = dimanche). */
  joursDeSalle: number[];
  /** Séances manquées : décalées (`date`) ou sautées (`date: null`), par semaine réelle. */
  decisions: { lundi: DateISO; seance: IdSeance; date: DateISO | null }[];
  /** Nombre de fois où « Remplacer » a été ouvert, par exercice (« Pas disponible » les 3 premières fois). */
  remplacerOuvert: Record<string, number>;
  /** Notes : poids corporel (grammes) et notes libres. */
  poids: { date: DateISO; g: number }[];
  notes: { id: number; date: DateISO; texte: string }[];
  /** Date de la dernière copie exportée (« Dernière copie : … »). */
  derniereCopie: DateISO | null;
}

export function nouvelleApp(depart: DateISO, materiel: Materiel = materielParDefaut()): EtatApp {
  return {
    depart,
    materiel,
    formules: [],
    etats: {},
    indisponibles: [],
    zonesBilan: [],
    plancheSansGene: false,
    semainesLegeres: [],
    journal: [],
    joursDeSalle: [...JOURS_DE_SALLE_DEFAUT],
    decisions: [],
    remplacerOuvert: {},
    poids: [],
    notes: [],
    derniereCopie: null,
  };
}

/** L'état d'un exercice ; jamais fait : son état de départ. */
export function etatDe(app: EtatApp, exo: string, semaine: number): EtatExo {
  return app.etats[exo] ?? nouvelEtat(regle(exo, semaine), app.materiel);
}

/** Les séances faites pendant la semaine réelle qui commence `lundi` (séances en plus comprises). */
export function seancesFaites(app: EtatApp, lundi: DateISO): EntreeJournal[] {
  const dimanche = ajouterJours(lundi, 6);
  return app.journal.filter((j) => j.date >= lundi && j.date <= dimanche);
}

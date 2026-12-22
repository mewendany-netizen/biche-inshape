/** L'état partagé par tous les écrans : les données d'Yléna, la date du jour, la navigation. */
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { EtatApp } from '../moteur/app';
import type { Zone } from '../moteur/bibliotheque';
import type { IdSeance, Seance } from '../moteur/programme';
import type { DateISO } from '../moteur/rythme';
import type { Souci } from '../stockage/soucis';

export type Ecran =
  | { nom: 'accueil' }
  | { nom: 'corps' }
  | { nom: 'focus' }
  | { nom: 'exercices' }
  | { nom: 'fiche'; exo: string }
  | { nom: 'notes' }
  | { nom: 'note'; id: number | null }
  | { nom: 'reglages' }
  | { nom: 'halteres' }
  | { nom: 'materiel' }
  | { nom: 'biche' }
  | { nom: 'calendrier' }
  | { nom: 'seance-passee'; date: DateISO; seance: IdSeance }
  | { nom: 'seance-prevue'; seance: IdSeance }
  | { nom: 'en-plus' }
  | { nom: 'bilan' }
  | { nom: 'seance' };

export interface Contexte {
  app: EtatApp;
  aujourdhui: DateISO;
  /** Avant la date de départ, le programme se lit comme au jour du départ (semaine 1). */
  jourProgramme: DateISO;
  avantDepart: boolean;
  /** Change les données : enregistrées aussitôt dans le téléphone (sauvegarde à chaque action). */
  maj: (f: (a: EtatApp) => EtatApp) => void;
  aller: (e: Ecran) => void;
  /** Remplace l'écran courant (pas de retour possible vers lui). */
  remplacerPar: (e: Ecran) => void;
  retour: () => void;
  /** Lance une séance (le petit film). */
  demarrer: (s: Seance, enPlus?: boolean) => void;
  /** Focus du jour choisi pour une séance d'aujourd'hui. */
  focus: Focus | null;
  choisirFocus: (f: Focus | null) => void;
  /** Semaine d'essai en cours : `app` est l'essai, `reel` les vraies données (date de départ, réglages). */
  essai: boolean;
  reel: EtatApp;
  majReel: (f: (a: EtatApp) => EtatApp) => void;
  commencerEssai: () => void;
  /** Fin de l'essai : ses données sont effacées, les réglages de la salle sont gardés. */
  terminerEssai: () => void;
  soucis: Souci[];
  viderSoucis: () => void;
  /** Remplace toutes les vraies données par une copie importée (un essai en cours s'arrête). */
  importerCopie: (e: EtatApp) => void;
  /** Efface tout : l'app redevient comme au premier lancement. */
  toutEffacer: () => void;
}

export interface Focus {
  date: DateISO;
  seance: IdSeance;
  zone: Zone;
}

export const Ctx = createContext<Contexte | null>(null);

export function useCtx(): Contexte {
  const c = useContext(Ctx);
  if (!c) throw new Error('contexte absent');
  return c;
}

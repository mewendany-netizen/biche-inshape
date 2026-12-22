/**
 * Petits souvenirs de l'interface, gardés dans le téléphone à côté des données : la séance en cours, le focus
 * du jour, une semaine légère refusée, le rappel du dimanche déjà vu. Ils ne font pas partie de la sauvegarde.
 */
import type { Focus } from '../moteur/actions';
import type { Film } from './film';
import { filmUtilisable } from '../stockage/verification';

const CLE_MEMO = 'biche-inshape:memo';
const CLE_FILM = 'biche-inshape:seance-en-cours';

export interface Memo {
  /** Date de la dernière séance quand la semaine légère a été refusée (on ne repose pas la question pour ces séances). */
  legereRefusee: string | null;
  /** Dimanche où le rappel de sauvegarde a été vu. */
  rappelVu: string | null;
  focus: Focus | null;
}

const VIDE: Memo = { legereRefusee: null, rappelVu: null, focus: null };

function stockage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function lireMemo(): Memo {
  try {
    const t = stockage()?.getItem(CLE_MEMO);
    return t ? { ...VIDE, ...(JSON.parse(t) as Partial<Memo>) } : { ...VIDE };
  } catch {
    return { ...VIDE };
  }
}

export function ecrireMemo(m: Memo): void {
  try {
    stockage()?.setItem(CLE_MEMO, JSON.stringify(m));
  } catch {
    // stockage plein ou refusé : rien de grave, ce ne sont que des souvenirs d'affichage
  }
}

/** La séance en cours. Abîmée ou venue d'une autre version de l'app : elle est retirée, sinon l'app ne s'ouvrirait plus. */
export function lireFilm(): Film | null {
  try {
    const t = stockage()?.getItem(CLE_FILM);
    if (!t) return null;
    const f: unknown = JSON.parse(t);
    if (filmUtilisable(f)) return f;
  } catch {
    // illisible : retirée ci-dessous
  }
  ecrireFilm(null);
  return null;
}

export function ecrireFilm(f: Film | null): void {
  try {
    if (f === null) stockage()?.removeItem(CLE_FILM);
    else stockage()?.setItem(CLE_FILM, JSON.stringify(f));
  } catch {
    // idem
  }
}

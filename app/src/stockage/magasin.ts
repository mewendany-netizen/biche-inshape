/**
 * Où les données vivent : IndexedDB dans le navigateur (repli sur localStorage), mémoire pour les tests.
 * La sauvegarde est automatique : l'app appelle `enregistrer` après chaque action.
 */
import type { EtatApp } from '../moteur/app';
import { ecrireFichier, lireFichier } from './donnees';

export interface Magasin {
  lire(): Promise<string | null>;
  ecrire(texte: string): Promise<void>;
  /** Efface ce qui est rangé sous cette clé (fin de la semaine d'essai). */
  effacer(): Promise<void>;
}

/**
 * Clés : `etat` (les vraies données d'Yléna), `essai` (la semaine d'essai, effacée ensuite),
 * `soucis` (les soucis signalés pour Mewen).
 */
export type Cle = 'etat' | 'essai' | 'soucis';

const BASE = 'biche-inshape';
const TABLE = 'donnees';

function requete<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((ok, ko) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}

export function magasinIndexedDB(idb: IDBFactory = indexedDB, cle: Cle = 'etat'): Magasin {
  const ouvrir = (): Promise<IDBDatabase> =>
    new Promise((ok, ko) => {
      const r = idb.open(BASE, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(TABLE);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    });
  return {
    async lire() {
      const db = await ouvrir();
      try {
        const v = await requete(db.transaction(TABLE, 'readonly').objectStore(TABLE).get(cle));
        return typeof v === 'string' ? v : null;
      } finally {
        db.close();
      }
    },
    async ecrire(texte) {
      const db = await ouvrir();
      try {
        const t = db.transaction(TABLE, 'readwrite');
        t.objectStore(TABLE).put(texte, cle);
        await fin(t);
      } finally {
        db.close();
      }
    },
    async effacer() {
      const db = await ouvrir();
      try {
        const t = db.transaction(TABLE, 'readwrite');
        t.objectStore(TABLE).delete(cle);
        await fin(t);
      } finally {
        db.close();
      }
    },
  };
}

function fin(t: IDBTransaction): Promise<void> {
  return new Promise<void>((ok, ko) => {
    t.oncomplete = () => ok();
    t.onerror = () => ko(t.error);
    t.onabort = () => ko(t.error);
  });
}

export function magasinLocalStorage(ls: Storage = localStorage, cle: Cle = 'etat'): Magasin {
  return {
    async lire() {
      return ls.getItem(`${BASE}:${cle}`);
    },
    async ecrire(texte) {
      ls.setItem(`${BASE}:${cle}`, texte);
    },
    async effacer() {
      ls.removeItem(`${BASE}:${cle}`);
    },
  };
}

export function magasinMemoire(): Magasin & { contenu: string | null } {
  const m = {
    contenu: null as string | null,
    async lire() {
      return m.contenu;
    },
    async ecrire(texte: string) {
      m.contenu = texte;
    },
    async effacer() {
      m.contenu = null;
    },
  };
  return m;
}

/** Le magasin du téléphone : IndexedDB si possible, sinon localStorage. */
export function magasinDuTelephone(cle: Cle = 'etat'): Magasin {
  if (typeof indexedDB !== 'undefined') return magasinIndexedDB(indexedDB, cle);
  return magasinLocalStorage(localStorage, cle);
}

/** Demande à iOS de garder les données de l'app (stockage persistant). Renvoie `true` si c'est accordé. */
export async function demanderStockagePersistant(): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    // le navigateur refuse : les données restent, sans garantie
  }
  return false;
}

export async function charger(m: Magasin): Promise<EtatApp | null> {
  const t = await m.lire();
  return t === null ? null : lireFichier(t);
}

export async function enregistrer(m: Magasin, etat: EtatApp): Promise<void> {
  await m.ecrire(ecrireFichier(etat));
}

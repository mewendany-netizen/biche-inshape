/** Gestes communs aux parcours : ouvrir, fermer, changer de jour. */
import { type Page, expect } from '@playwright/test';
import type { EtatApp } from '../src/moteur/etat';
import { ecrireFichier } from '../src/stockage/donnees';
import { SCENARIOS } from '../tests/scenarios';

export interface Donnees {
  date: string;
  /** Contenu exact de chaque case du téléphone (texte, même abîmé). */
  etat?: string | undefined;
  essai?: string | undefined;
  soucis?: string | undefined;
  film?: string | undefined;
}

export function scenario(nom: string, changer: (a: EtatApp) => EtatApp = (a) => a): Donnees & { app: EtatApp } {
  const s = SCENARIOS[nom];
  if (!s) throw new Error(`scénario inconnu : ${nom}`);
  const app = changer(s.etat());
  return { date: s.date, app, etat: ecrireFichier(app), essai: s.essai ? ecrireFichier(s.essai()) : undefined, film: s.film?.(app) };
}

export async function poser(page: Page, d: Donnees): Promise<void> {
  await page.goto('biche/semaine-01.svg'); // même adresse, sans lancer l'app
  await page.evaluate(async (x) => {
    localStorage.clear();
    if (x.film) localStorage.setItem('biche-inshape:seance-en-cours', x.film);
    await new Promise<void>((ok, ko) => {
      const r = indexedDB.open('biche-inshape', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('donnees');
      r.onerror = () => ko(r.error);
      r.onsuccess = () => {
        const t = r.result.transaction('donnees', 'readwrite');
        const o = t.objectStore('donnees');
        o.clear();
        for (const k of ['etat', 'essai', 'soucis'] as const) if (x[k] !== undefined) o.put(x[k], k);
        t.oncomplete = () => {
          r.result.close();
          ok();
        };
      };
    });
  }, d);
}

export async function ouvrir(page: Page, d: Donnees): Promise<void> {
  await poser(page, d);
  await page.goto(`?date=${d.date}`);
}

/** Ferme et rouvre l'app, comme une personne : un instant après le dernier geste (enregistrer prend environ 10 ms). */
export async function recharger(page: Page): Promise<void> {
  await page.waitForTimeout(150);
  await page.reload();
}

/** Ferme l'app et la rouvre un autre jour. */
export async function rouvrirLe(page: Page, date: string): Promise<void> {
  await page.waitForTimeout(150);
  await page.goto(`?date=${date}`);
}

/** Le texte rangé dans le téléphone sous cette clé. */
export async function lireBrut(page: Page, cle: 'etat' | 'essai' | 'soucis' = 'etat'): Promise<string | null> {
  return page.evaluate(
    (k) =>
      new Promise<string | null>((ok) => {
        const r = indexedDB.open('biche-inshape', 1);
        r.onsuccess = () => {
          const g = r.result.transaction('donnees').objectStore('donnees').get(k);
          g.onsuccess = () => {
            r.result.close();
            ok((g.result as string | undefined) ?? null);
          };
        };
      }),
    cle,
  );
}

export async function lire(page: Page, cle: 'etat' | 'essai' = 'etat'): Promise<EtatApp> {
  const t = await lireBrut(page, cle);
  if (t === null) throw new Error(`rien sous « ${cle} »`);
  return (JSON.parse(t) as { etat: EtatApp }).etat;
}

export const bouton = (page: Page, nom: string | RegExp, exact = false) => page.getByRole('button', { name: nom, exact });

/** Aucune erreur JavaScript pendant le test : à appeler au début, vérifier la liste à la fin. */
export function ecouterErreurs(page: Page): string[] {
  const l: string[] = [];
  page.on('pageerror', (e) => l.push(String(e)));
  return l;
}

const SUITE = [
  'Suivant',
  'Lancer le chrono',
  'Fait',
  "C'est parti",
  'Série terminée',
  '2 à 4',
  'Terminé',
  'Continuer',
  'Valider',
  'Non, aucune',
  "Retour à l'accueil",
];

/** Déroule la séance en touchant les vrais boutons ; les chronos sont accélérés. Rend la liste des écrans vus. */
export async function derouler(page: Page, jusqua?: RegExp, opts: { passer?: boolean } = {}): Promise<string[]> {
  const vus: string[] = [];
  for (let n = 0; n < 500; n++) {
    await page.waitForTimeout(25);
    const texte = await page.locator('#app').innerText();
    vus.push(texte);
    if (jusqua?.test(texte)) return vus;
    if (/Souffle un peu/.test(texte) || (opts.passer && /Lancer le chrono/.test(texte))) {
      await bouton(page, 'Passer').click();
      continue;
    }
    if (/Prête \?|L'écran passe tout seul|Côté gauche dans/.test(texte)) {
      await page.clock.runFor(4000);
      continue;
    }
    if (/Comment c'était \?/i.test(texte)) await bouton(page, 'Bien').click();
    if (/Une réponse par exo/.test(texte)) for (const b of await bouton(page, 'Bien', true).all()) await b.click();
    let touche: string | null = null;
    for (const nom of SUITE) {
      const b = bouton(page, nom).first();
      if ((await b.count()) && (await b.isVisible()) && (await b.isEnabled())) {
        await b.click();
        touche = nom;
        break;
      }
    }
    if (touche === null) throw new Error(`séance bloquée sur : ${texte.slice(0, 200)}`);
    if (touche === "Retour à l'accueil") return vus;
  }
  throw new Error('séance sans fin');
}

export async function attendreAccueil(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: /Coucou Yléna|Bravo Yléna/ })).toBeVisible();
}

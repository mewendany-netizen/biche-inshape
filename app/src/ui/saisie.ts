/** Lire un poids tapé au clavier. */
import { kg } from '../moteur/textesCharges';

/** « 2,5 » → 2500 g ; `null` si illisible. */
export function lireKg(t: string, max = 200): number | null {
  const n = Number(t.trim().replace(',', '.').replace(/\s*kg$/i, ''));
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n * 1000);
}

export function kgSansUnite(g: number): string {
  return kg(g).replace(' kg', '');
}

/** « 45,2 » → 45200 g ; `null` si ce n'est pas un poids plausible. */
export function lirePoids(t: string): number | null {
  const n = Number(t.trim().replace(',', '.').replace(/\s*kg$/i, ''));
  if (!Number.isFinite(n) || n < 20 || n > 300) return null;
  return Math.round(n * 10) * 100;
}

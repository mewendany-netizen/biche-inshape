/** Lire un poids tapé au clavier. */

/** « 2,5 » → 2500 g ; `null` si illisible. */
export function lireKg(t: string, max = 200): number | null {
  const n = Number(
    t
      .trim()
      .replace(',', '.')
      .replace(/\s*kg$/i, ''),
  );
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n * 1000);
}

/** « 45,2 » → 45200 g ; `null` si ce n'est pas un poids plausible. */
export function lirePoids(t: string): number | null {
  const g = lireKg(t, 300);
  return g === null || g < 20_000 ? null : Math.round(g / 100) * 100;
}

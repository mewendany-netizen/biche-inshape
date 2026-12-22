/** Tous les écrans, sur plusieurs tailles de téléphone. */
import { expect, test } from '@playwright/test';
import { ouvrir, scenario } from './outils';
import { ECRANS } from './ecrans';

const TAILLES = { 'petit Android': [360, 640], 'iPhone SE': [375, 667], 'iPhone 16': [393, 852], 'grand iPhone': [440, 956] } as const;

for (const [taille, [width, height]] of Object.entries(TAILLES)) {
  test(`P43 · ${taille} (${width} × ${height}) : rien ne dépasse, le bouton principal est visible`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height });
    for (const [nom, scen, clics] of ECRANS) {
      await ouvrir(page, scenario(scen));
      for (const c of clics) await page.locator(c).first().click();
      await page.waitForTimeout(50);
      const pb = await page.evaluate(() => {
        const l: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) l.push('page trop large');
        for (const b of document.querySelectorAll<HTMLElement>('.ecran button, .feuille button')) {
          const r = b.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.left < -1 || r.right > innerWidth + 1)
            if (!b.closest('[style*="overflow-x"]')) l.push(`bouton hors écran : ${b.innerText || b.ariaLabel}`);
          if (!b.closest('.defile') && !b.closest('.feuille') && r.bottom > innerHeight + 1)
            l.push(`bouton sous l'écran : ${b.innerText || b.ariaLabel}`);
        }
        return l;
      });
      expect(pb, nom).toEqual([]);
    }
  });
}

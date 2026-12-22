import { test } from '@playwright/test';
import { ouvrir, scenario } from './outils';
test('mesure', async ({ page }) => {
  test.setTimeout(90_000);
  const l: string[] = [];
  page.on('pageerror', (e) => l.push('ERR ' + e));
  page.on('requestfailed', (r) => l.push('KO ' + r.url().slice(0, 90)));
  for (let k = 0; k < 2; k++) {
    await ouvrir(page, scenario('essai-en-cours'));
    await page.waitForTimeout(500);
    const r = await page.evaluate(
      () =>
        new Promise((ok) => {
          const t0 = performance.now();
          let d = t0, pire = 0, vu = 0;
          const id = setInterval(() => {
            const n = performance.now();
            pire = Math.max(pire, n - d);
            d = n;
            const t = document.querySelector('textarea');
            if (t && !vu) vu = n - t0;
            if ((vu && n - t0 > vu + 6000) || n - t0 > 30000) {
              clearInterval(id);
              const b = t?.getBoundingClientRect();
              ok({ vu, pire, boite: b && [b.x, b.y, b.width, b.height], img: document.querySelector<HTMLImageElement>('.feuille img')?.naturalHeight, h: innerHeight });
            }
          }, 10);
          [...document.querySelectorAll('button')].find((x) => x.textContent!.includes('Signaler'))!.click();
        }),
    );
    l.push(JSON.stringify(r));
    const t = Date.now();
    await page.getByLabel('Le souci en quelques mots').fill('x', { timeout: 20_000 }).then(() => l.push('fill ' + (Date.now() - t)), (e) => l.push('fill KO ' + String(e).slice(0, 80)));
  }
  throw new Error(l.join('\n'));
});

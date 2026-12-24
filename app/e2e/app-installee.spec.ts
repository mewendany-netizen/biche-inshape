/** L'app installée : sans réseau, mise à jour, écran allumé. */
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { type Page, expect, test } from '@playwright/test';
import paquet from '../package.json' with { type: 'json' };
import type { EtatApp } from '../src/moteur/etat';
import { type Donnees, attendreAccueil, bouton, derouler, ecouterErreurs, lire, ouvrir, recharger, scenario } from './outils';

test.use({ serviceWorkers: 'allow' });

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Un serveur comme GitHub Pages : chaque fichier peut être gardé 10 minutes par le téléphone (max-age=600). */
function servir(dossier: string): Promise<{ serveur: Server; url: string }> {
  const serveur = createServer((q, r) => {
    const chemin = new URL(q.url ?? '/', 'http://x').pathname;
    const f = join(dossier, chemin === '/' ? 'index.html' : decodeURIComponent(chemin));
    try {
      if (!statSync(f).isFile()) throw new Error();
      r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' });
      r.end(readFileSync(f));
    } catch {
      r.writeHead(404);
      r.end();
    }
  });
  return new Promise((ok) =>
    serveur.listen(0, '127.0.0.1', () => ok({ serveur, url: `http://localhost:${(serveur.address() as AddressInfo).port}/` })),
  );
}

const installee = (page: Page) =>
  page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    while (!navigator.serviceWorker.controller) await new Promise((ok) => setTimeout(ok, 50));
  });

test("P41 · sans réseau : l'app s'ouvre et marche", async ({ page }) => {
  const { serveur, url } = await servir('dist');
  await page.goto(`${url}?date=2026-12-23`);
  await installee(page);
  // Le site ne répond plus du tout (marche aussi dans WebKit, où l'outil de test ne sait pas couper le réseau).
  serveur.closeAllConnections();
  await new Promise((ok) => serveur.close(ok));
  await expect(page.evaluate(() => fetch('./absent.txt'))).rejects.toThrow();
  const erreurs = ecouterErreurs(page);
  await page.goto(`${url}?date=2026-12-28`);
  await expect(bouton(page, 'Démarrer')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { Rig: { EXOS: unknown[] } }).Rig.EXOS.length)).toBe(95);
  expect(
    await page.evaluate(
      async () => (await document.fonts.ready, document.fonts.check('700 16px Nunito') && document.fonts.check('600 16px Fredoka')),
    ),
  ).toBe(true);
  await bouton(page, 'Voir ma biche').click();
  expect(await page.locator('img').evaluateAll((l) => (l as HTMLImageElement[]).every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
  await bouton(page, 'Retour').click();
  await page.getByRole('navigation').getByText('Notes').click();
  await bouton(page, 'Nouvelle note').click();
  await page.getByRole('textbox').fill('sans réseau');
  await bouton(page, 'Enregistrer').click();
  await expect.poll(async () => (await lire(page)).notes.length).toBe(1);
  await recharger(page);
  expect((await lire(page)).notes[0]?.texte).toBe('sans réseau');
  expect(erreurs).toEqual([]);
});

test("P42 · nouvelle version en ligne : elle sert à l'ouverture suivante, données gardées", async ({ page }) => {
  const dossier = mkdtempSync(join(tmpdir(), 'biche-'));
  cpSync('dist', dossier, { recursive: true });
  const { serveur, url } = await servir(dossier);
  try {
    await page.goto(`${url}?date=2026-12-23`);
    await attendreAccueil(page);
    await installee(page);
    const donnees = await lire(page);
    // Version 2 : le programme change de nom de fichier, comme après chaque construction ; l'ancien n'existe plus.
    const js = readdirSync(join(dossier, 'assets')).find((f) => /^index-.*\.js$/.test(f))!;
    writeFileSync(
      join(dossier, 'assets', 'index-V2.js'),
      readFileSync(join(dossier, 'assets', js), 'utf8').replaceAll('Coucou Yléna', 'Coucou Yléna 2'),
    );
    rmSync(join(dossier, 'assets', js));
    writeFileSync(join(dossier, 'index.html'), readFileSync(join(dossier, 'index.html'), 'utf8').replaceAll(js, 'index-V2.js'));
    execFileSync('node', ['scripts/service-worker.mjs', dossier]);
    await page.evaluate(async () => {
      const r = (await navigator.serviceWorker.getRegistration())!;
      const change = new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
      await r.update();
      await change;
    });
    await page.goto(`${url}?date=2026-12-23`);
    await expect(page.locator('#app'), 'jamais d’écran blanc').not.toBeEmpty();
    await expect(page.getByRole('heading', { name: 'Coucou Yléna 2' })).toBeVisible();
    expect(await lire(page)).toEqual(donnees);
    // La nouvelle version est complète dans le téléphone : elle s'ouvre aussi quand le site ne répond plus.
    serveur.closeAllConnections();
    await new Promise((ok) => serveur.close(ok));
    await page.goto(`${url}?date=2026-12-23`);
    await expect(page.getByRole('heading', { name: 'Coucou Yléna 2' })).toBeVisible();
  } finally {
    serveur.close();
    rmSync(dossier, { recursive: true });
  }
});

// Vraies données des versions mises en ligne. 1.0.0 : une note, une semaine d'essai, une séance faite, une autre arrêtée pendant un repos.
// 1.1.0 : la même chose sans essai, arrêtée sur un exercice que la 1.2.0 ne prévoit plus cette semaine-là.
for (const version of ['1.0.0', '1.1.0'])
  test(`P42 · données écrites par la version ${version} : gardées, et la séance commencée reprend au même endroit`, async ({ page }) => {
    const erreurs = ecouterErreurs(page);
    const d = JSON.parse(readFileSync(`e2e/donnees-${version}.json`, 'utf8')) as Donnees & { etat: string; film: string };
    const etat = (t: string) => (JSON.parse(t) as { etat: EtatApp }).etat;
    // 30 s avant la fin du repos enregistré
    await page.clock.install({ time: (JSON.parse(d.film) as { etape: { fin: number } }).etape.fin - 30_000 });
    await ouvrir(page, d);
    await expect(page.getByText('Souffle un peu')).toBeVisible();
    expect(await lire(page)).toEqual(etat(d.etat));
    if (d.essai) expect(await lire(page, 'essai')).toEqual(etat(d.essai));
    await derouler(page);
    await attendreAccueil(page);
    const prevus = (JSON.parse(d.film) as { preparee: { exos: { item: { exo: string } }[] } }).preparee.exos.map((x) => x.item.exo);
    const journal = (await lire(page, d.essai ? 'essai' : 'etat')).journal;
    expect(journal.at(-1)!.exos.map((x) => x.exo)).toEqual(prevus);
    expect(journal.at(-1)!.exos.every((x) => x.faites === x.prevues)).toBe(true);
    expect(erreurs).toEqual([]);
  });

test("Le numéro de version s'affiche en bas des Réglages", async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Réglages').click();
  await expect(page.getByText(`Version ${paquet.version}`, { exact: true })).toBeVisible();
});

/** Exporter, importer, tout effacer, données abîmées. */
import { readFile } from 'node:fs/promises';
import { type Page, expect, test } from '@playwright/test';
import { attendreAccueil, bouton, ecouterErreurs, lire, lireBrut, ouvrir, scenario, recharger } from './outils';

const importer = (page: Page, contenu: string) =>
  page.locator('input[type=file]').setInputFiles({ name: 'copie.json', mimeType: 'application/json', buffer: Buffer.from(contenu) });

async function exporter(page: Page): Promise<string> {
  await bouton(page, 'Réglages').click();
  const [f] = await Promise.all([page.waitForEvent('download'), bouton(page, 'Exporter', true).click()]);
  await expect(page.getByText('Copie créée.')).toBeVisible();
  return readFile(await f.path(), 'utf8');
}

for (const nom of ['semaine-2-mercredi', '12-mois']) {
  test(`P36 · changer de téléphone (${nom})`, async ({ page, browser }) => {
    const s = scenario(nom);
    await ouvrir(page, s);
    const copie = await exporter(page);
    const avant = await lire(page);
    expect(avant.journal.length).toBeGreaterThan(0);
    for (const viewport of [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 402, height: 874 },
      { width: 440, height: 956 },
    ]) {
      const ctx = await browser.newContext({ baseURL: 'http://localhost:4173/', viewport });
      const neuf = await ctx.newPage();
      await neuf.goto(`?date=${s.date}`);
      await attendreAccueil(neuf);
      expect((await lire(neuf)).journal).toEqual([]);
      await bouton(neuf, 'Réglages').click();
      await importer(neuf, copie);
      await bouton(neuf, 'Remplacer').click();
      await expect(neuf.getByText('Copie importée.')).toBeVisible();
      await expect.poll(() => lire(neuf)).toEqual(avant);
      await recharger(neuf);
      await attendreAccueil(neuf);
      expect(await lire(neuf)).toEqual(avant);
      expect(await neuf.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await ctx.close();
    }
  });
}

test("P36 · pendant la semaine d'essai, ce sont les vraies données", async ({ page }) => {
  await ouvrir(page, scenario('essai-en-cours'));
  const reel = await lire(page);
  const copie = await exporter(page);
  expect({ ...JSON.parse(copie).etat, derniereCopie: null }).toEqual({ ...reel, derniereCopie: null });
  await importer(page, scenario('semaine-2-mercredi').etat!);
  await bouton(page, 'Remplacer').click();
  await expect.poll(async () => (await lire(page)).journal.length).toBe(3);
  expect(await lireBrut(page, 'essai')).toBeNull();
});

test('P36 · export refusé par le téléphone', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, { canShare: () => true, share: () => Promise.reject(new DOMException('refusé', 'NotAllowedError')) });
  });
  await ouvrir(page, scenario('avant-depart'));
  await bouton(page, 'Réglages').click();
  await bouton(page, 'Exporter', true).click();
  await expect(page.getByText("La copie n'a pas pu être créée.")).toBeVisible();
  expect((await lire(page)).derniereCopie).toBeNull();
});

const bon = () => JSON.parse(scenario('semaine-2-mercredi').etat!) as { version: number; etat: Record<string, unknown> };
const avec = (champs: Record<string, unknown>) => {
  const b = bon();
  return JSON.stringify({ ...b, etat: { ...b.etat, ...champs } });
};
const MAUVAIS: [string, () => string][] = [
  ['vide', () => ''],
  ['du texte', () => 'coucou'],
  ['coupé en deux', () => scenario('semaine-2-mercredi').etat!.slice(0, 900)],
  ["d'une autre app", () => '{"app":"autre","version":1,"etat":{}}'],
  ["d'une version future", () => JSON.stringify({ ...bon(), version: 99 })],
  ['journal abîmé', () => avec({ journal: null })],
  ['séance abîmée', () => avec({ journal: [{ date: '2026-12-07' }] })],
  [
    'exercice inconnu',
    () =>
      avec({
        journal: [
          {
            ...(bon().etat['journal'] as object[])[0],
            exos: [{ exo: 'inconnu', emplacement: 'x', prevues: 1, faites: 1, series: [], avis: null }],
          },
        ],
      }),
  ],
  ['date impossible', () => avec({ depart: '2026-99-99' })],
  ['notes abîmées', () => avec({ notes: 'x' })],
  ['charge abîmée', () => avec({ etats: { 'rdl-halteres': { charge: 5 } } })],
];
for (const [nom, contenu] of MAUVAIS) {
  test(`P37 · mauvais fichier refusé : ${nom}`, async ({ page }) => {
    const erreurs = ecouterErreurs(page);
    await ouvrir(page, scenario('semaine-2-mercredi'));
    const avant = await lireBrut(page);
    await bouton(page, 'Réglages').click();
    await importer(page, contenu());
    await expect(page.getByRole('heading', { name: 'Fichier refusé' })).toBeVisible();
    await bouton(page, 'Compris').click();
    expect(await lireBrut(page)).toBe(avant);
    expect(erreurs).toEqual([]);
  });
}

for (const nom of ['semaine-2-mercredi', '12-mois', 'essai-en-cours', 'en-seance']) {
  test(`P38 · tout effacer (${nom})`, async ({ page, browser }) => {
    const s = scenario(nom);
    const neuf = await (await browser.newContext({ baseURL: 'http://localhost:4173/', viewport: { width: 375, height: 667 } })).newPage();
    await neuf.goto(`?date=${s.date}`);
    await attendreAccueil(neuf);
    await ouvrir(page, nom === 'en-seance' ? { ...s, film: undefined } : s);
    const avant = await lireBrut(page);
    await bouton(page, 'Réglages').click();
    await bouton(page, 'Tout effacer et repartir de zéro').click();
    await bouton(page, 'Garder mes données').click();
    await bouton(page, 'Tout effacer et repartir de zéro').click();
    await bouton(page, 'Continuer', true).click();
    expect(await lireBrut(page)).toBe(avant);
    await bouton(page, 'Tout effacer', true).click();
    for (let k = 0; k < 2; k++) {
      await attendreAccueil(page);
      await expect.poll(() => lire(page)).toEqual(await lire(neuf));
      expect(await lireBrut(page, 'essai')).toBeNull();
      expect(await page.locator('body').innerText()).toBe(await neuf.locator('body').innerText());
      await recharger(page);
    }
  });
}

test('P39 · données illisibles : pas d’écran blanc, import possible', async ({ page }) => {
  await ouvrir(page, { date: '2026-12-16', etat: '{"app":"biche' });
  await expect(page.getByText("Rien n'est effacé. Tu peux importer ta dernière sauvegarde.")).toBeVisible();
  expect(await lireBrut(page)).toBe('{"app":"biche');
  await importer(page, 'nul');
  await expect(page.getByText(/pas une sauvegarde/)).toBeVisible();
  await importer(page, scenario('semaine-2-mercredi').etat!);
  await expect(bouton(page, 'Démarrer')).toBeVisible();
  await recharger(page);
  await expect(bouton(page, 'Démarrer')).toBeVisible();
});

test('P39 · données illisibles pendant un essai : la copie importée remplace tout, l’essai ne revient pas', async ({ page }) => {
  const essai = scenario('essai-en-cours');
  await ouvrir(page, { ...essai, etat: 'abîmé' });
  await importer(page, essai.etat!);
  await expect(page.getByText('Le programme commence lundi')).toBeVisible();
  await expect.poll(() => lireBrut(page, 'essai')).toBeNull();
  await recharger(page);
  await expect(page.getByText('Le programme commence lundi')).toBeVisible();
});

test('P39 · essai abîmé : les vraies données restent accessibles', async ({ page }) => {
  await ouvrir(page, { ...scenario('semaine-2-mercredi'), essai: '{abîmé' });
  await expect(bouton(page, 'Démarrer')).toBeVisible();
  expect((await lire(page)).journal).toHaveLength(3);
});

for (const [nom, film] of [
  ['forme inconnue', '{"date":"2026-12-16"}'],
  ['exercice disparu', null],
] as const) {
  for (const date of ['2026-12-16', '2026-12-17']) {
    test(`P39 · séance en cours abîmée (${nom}), rouverte le ${date}`, async ({ page }) => {
      const erreurs = ecouterErreurs(page);
      const s = scenario('en-seance');
      await ouvrir(page, { ...s, date, film: film ?? s.film!.replaceAll('tirage-vertical', 'exercice-disparu') });
      await attendreAccueil(page);
      expect((await lire(page)).journal).toHaveLength(3);
      expect(erreurs).toEqual([]);
    });
  }
}

test("P40 · le téléphone refuse d'enregistrer : message, l'app continue", async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await attendreAccueil(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('plein', 'QuotaExceededError');
    };
  });
  await page.getByRole('navigation').getByText('Notes').click();
  await bouton(page, 'Nouvelle note').click();
  await page.getByRole('textbox').fill('essai');
  await bouton(page, 'Enregistrer').click();
  await expect(page.getByRole('alert').filter({ hasText: "La sauvegarde n'a pas marché" })).toBeVisible();
  await expect(page.getByText('essai')).toBeVisible();
});

test("P40 · pas de stockage du tout : l'app le dit au lieu de rester blanche", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException('interdit', 'SecurityError');
    };
  });
  await page.goto('?date=2026-12-16');
  await expect(page.getByRole('heading', { name: 'Oups' })).toBeVisible();
});

/** Premier lancement et semaine d'essai. */
import { expect, test } from '@playwright/test';
import { attendreAccueil, bouton, derouler, ecouterErreurs, lire, lireBrut, ouvrir, scenario, rouvrirLe } from './outils';

test('P01 · premier lancement : app vierge', async ({ page }) => {
  const erreurs = ecouterErreurs(page);
  await page.goto('?date=2026-12-22'); // un mardi, rien dans le téléphone
  await attendreAccueil(page);
  await expect(page.getByText('Le programme commence lundi')).toBeVisible();
  await expect(page.getByText('lun. 28 déc. 2026')).toBeVisible();
  const e = await lire(page);
  expect(e.depart).toBe('2026-12-28');
  expect(e.journal).toEqual([]);
  for (const onglet of ['Mon corps', 'Exercices', 'Notes', 'Accueil']) await page.getByRole('navigation').getByText(onglet).click();
  await attendreAccueil(page);
  expect(erreurs).toEqual([]);
});

test('P02 · date de départ changée, un autre jour que lundi', async ({ page }) => {
  await page.goto('?date=2026-12-22');
  await bouton(page, 'Réglages').click();
  await bouton(page, /Début du programme/).click();
  await page.getByLabel('Date de départ').fill('2026-12-23');
  await bouton(page, 'Valider').click();
  await expect(page.getByText('mer. 23 déc. 2026')).toBeVisible();
  // Le jour du départ, un mercredi : rien n'a pu être manqué lundi ou mardi.
  await rouvrirLe(page, '2026-12-23');
  await attendreAccueil(page);
  await expect(page.getByText(/n'a pas été faite/)).toHaveCount(0);
  await expect(bouton(page, /^Démarrer|^Maintenant/).first()).toBeVisible();
});

test('P02 · date vide ou absurde refusée', async ({ page }) => {
  await page.goto('?date=2026-12-22');
  await bouton(page, 'Réglages').click();
  await bouton(page, /Début du programme/).click();
  const champ = page.getByLabel('Date de départ');
  await champ.fill('');
  await expect(bouton(page, 'Valider')).toBeDisabled();
  await champ.fill('0002-01-01'); // année mal tapée
  await expect(bouton(page, 'Valider')).toBeDisabled();
  expect((await lire(page)).depart).toBe('2026-12-28');
});

test("P03 · semaine d'essai commencée un mercredi, puis vrai départ", async ({ page }) => {
  test.setTimeout(60_000);
  const erreurs = ecouterErreurs(page);
  await page.clock.install({ time: new Date('2026-12-23T18:00:00') });
  await page.goto('?date=2026-12-23');
  await bouton(page, "Faire une semaine d'essai").click();
  await attendreAccueil(page);
  await expect(page.getByText(/n'a pas été faite/), "rien n'est manqué : l'essai vient de commencer").toHaveCount(0);
  await bouton(page, /^Démarrer|^Maintenant/)
    .first()
    .click();
  await derouler(page);
  await expect.poll(async () => (await lire(page, 'essai')).journal.length).toBe(1);
  expect((await lire(page)).journal).toEqual([]);
  // Un réglage de salle change pendant l'essai
  await bouton(page, 'Réglages').click();
  await bouton(page, /Mon plus petit disque/).click();
  await bouton(page, '5 kg', true).click();
  await rouvrirLe(page, '2026-12-28');
  await expect(page.getByText("La semaine d'essai est finie")).toBeVisible();
  await bouton(page, "C'est parti !").click();
  await expect(bouton(page, 'Démarrer')).toBeVisible();
  expect(await lireBrut(page, 'essai')).toBeNull();
  const e = await lire(page);
  expect(e.journal).toEqual([]);
  expect(e.materiel.plusPetitDisque).toBe(5000);
  expect(erreurs).toEqual([]);
});

test("P03 · l'essai s'arrête à la main", async ({ page }) => {
  await ouvrir(page, scenario('essai-en-cours'));
  await bouton(page, 'Réglages').click();
  await bouton(page, "Arrêter l'essai maintenant").click();
  await bouton(page, 'Arrêter', true).click();
  await expect(page.getByText('Le programme commence lundi')).toBeVisible();
  expect(await lireBrut(page, 'essai')).toBeNull();
});

test('P04 · signaler un souci, l’envoyer, l’effacer', async ({ page }) => {
  await ouvrir(page, scenario('essai-en-cours'));
  await bouton(page, 'Essai · Signaler un souci').click();
  const mot = page.getByLabel('Le souci en quelques mots');
  await expect(mot).toBeVisible({ timeout: 15_000 }); // Safari : la toute 1re capture peut prendre quelques secondes
  await mot.fill('Bouton <b>trop</b> petit');
  await bouton(page, 'Garder pour Mewen').click();
  await expect(bouton(page, 'Gardé pour Mewen')).toBeVisible();
  const soucis = JSON.parse((await lireBrut(page, 'soucis')) ?? '[]') as { image: string; texte: string }[];
  expect(soucis).toHaveLength(1);
  expect(soucis[0]?.image).toMatch(/^data:image\/png/);
  await bouton(page, 'Réglages').click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), bouton(page, 'Envoyer à Mewen').click()]);
  expect(fichier.suggestedFilename()).toBe('biche-inshape-soucis-2026-12-02.html');
  const texte = await (await import('node:fs/promises')).readFile(await fichier.path(), 'utf8');
  expect(texte).toContain('Bouton &lt;b&gt;trop&lt;/b&gt; petit');
  await bouton(page, 'Effacer', true).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Effacer' }).click();
  await expect(page.getByText(/Soucis signalés/)).toHaveCount(0);
  expect(await lireBrut(page, 'soucis')).toBeNull();
});

test("P04 · l'envoi est refusé par le téléphone : un message le dit", async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, { canShare: () => true, share: () => Promise.reject(new DOMException('refusé', 'NotAllowedError')) });
  });
  const erreurs = ecouterErreurs(page);
  const s = scenario('essai-en-cours');
  await ouvrir(page, {
    ...s,
    soucis: JSON.stringify([
      { id: 1, quand: '2026-12-02T10:00:00', date: '2026-12-02', ecran: 'accueil', texte: 'x', image: null, details: {} },
    ]),
  });
  await bouton(page, 'Réglages').click();
  await bouton(page, 'Envoyer à Mewen').click();
  await expect(page.getByText(/pas pu/)).toBeVisible();
  expect(erreurs).toEqual([]);
  // Rien n'est perdu
  expect(await lireBrut(page, 'soucis')).toContain('"texte":"x"');
  // Même message sur l'écran de fin de l'essai
  await page.goto('?date=2026-12-07');
  await bouton(page, 'Envoyer le souci à Mewen').click();
  await expect(page.getByText(/pas pu/)).toBeVisible();
});

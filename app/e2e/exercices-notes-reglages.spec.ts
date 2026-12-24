/** Exercices, notes, réglages. */
import { type Page, expect, test } from '@playwright/test';
import { attendreAccueil, bouton, lire, ouvrir, scenario, recharger } from './outils';

const onglet = (page: Page, nom: string) => page.getByRole('navigation').getByText(nom).click();

test('P27 · chercher et filtrer', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await onglet(page, 'Exercices');
  const champ = page.getByPlaceholder('Rechercher');
  await champ.fill('elevation'); // sans accent
  await expect(bouton(page, /Élévations latérales haltères/)).toBeVisible();
  await expect(bouton(page, /RDL/)).toHaveCount(0);
  await champ.fill('zzz');
  await expect(page.getByText('Aucun exercice ne correspond.')).toBeVisible();
  await champ.fill('');
  await bouton(page, 'Pecs', true).click();
  await expect(bouton(page, /Pec deck/)).toBeVisible();
  await expect(bouton(page, /RDL/)).toHaveCount(0);
});

test('P28 · fiche : changer la charge', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await onglet(page, 'Exercices');
  await bouton(page, /RDL haltères/).click();
  await page.getByText('i · Plus de détails').click();
  await expect(page.getByText('Pieds largeur de hanches, genoux légèrement fléchis')).toBeVisible();
  const g = async () => ((await lire(page)).etats['rdl-halteres']?.charge as { g: number }).g;
  const avant = await g();
  await bouton(page, 'Monter la charge').click();
  await expect.poll(g).toBeGreaterThan(avant);
  await bouton(page, 'Baisser la charge').click();
  await expect.poll(g).toBe(avant);
  const moins = bouton(page, 'Baisser la charge');
  for (let k = 0; k < 40 && (await moins.isEnabled()); k++) await moins.click();
  await expect(moins, 'arrêt au plus léger').toBeDisabled();
  expect(await g()).toBeGreaterThan(0);
});

test('P29 · pas disponible, puis elle existe finalement', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await onglet(page, 'Exercices');
  await bouton(page, /Tirage vertical Dos/)
    .first()
    .click();
  await bouton(page, 'Pas disponible dans ma salle').click();
  await expect(page.getByText("Indisponible dans ta salle : il n'est plus proposé.")).toBeVisible();
  await bouton(page, 'Retour').click();
  await onglet(page, 'Accueil');
  await page.getByRole('heading', { name: 'Haut du corps' }).click();
  await expect(page.getByText('Tirage vertical', { exact: true })).toHaveCount(0);
  await bouton(page, 'Retour').click();
  await onglet(page, 'Exercices');
  await bouton(page, /Pas dans ta salle/).click();
  await bouton(page, 'Elle existe finalement').click();
  expect((await lire(page)).indisponibles).toEqual([]);
});

test('P30 · ajouter un poids', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await onglet(page, 'Notes');
  await bouton(page, '+ Ajouter un poids').click();
  const champ = page.getByRole('dialog').getByRole('textbox');
  for (const mauvais of ['', 'abc', '5', '999', '-45', '45,2,1']) {
    await champ.fill(mauvais);
    await expect(bouton(page, 'Valider'), `« ${mauvais} » refusé`).toBeDisabled();
  }
  await champ.fill('60,7');
  await bouton(page, 'Valider').click();
  await expect(page.getByText('60,7 kg')).toBeVisible();
  await recharger(page);
  expect((await lire(page)).poids).toContainEqual({ date: '2026-12-16', g: 60700 });
});

test('P31 · ajouter, modifier, supprimer une note', async ({ page }) => {
  await ouvrir(page, scenario('avant-depart'));
  await onglet(page, 'Notes');
  await bouton(page, 'Nouvelle note').click();
  const champ = page.getByRole('textbox');
  await champ.fill('   ');
  await expect(bouton(page, 'Enregistrer')).toBeDisabled();
  await champ.fill('Siège sur 5 <script>alert(1)</script> 💪');
  await bouton(page, 'Enregistrer').click();
  await bouton(page, /Siège sur 5/).click();
  await page.getByRole('textbox').fill('Siège sur 6');
  await bouton(page, 'Enregistrer').click();
  await expect.poll(async () => (await lire(page)).notes[0]?.texte).toBe('Siège sur 6');
  await recharger(page);
  await onglet(page, 'Notes');
  await bouton(page, /Siège sur 6/).click();
  await bouton(page, 'Supprimer la note').click();
  await bouton(page, 'Garder').click();
  await bouton(page, 'Supprimer la note').click();
  await bouton(page, 'Supprimer', true).click();
  await expect(page.getByText('Siège sur 6')).toHaveCount(0);
  expect((await lire(page)).notes).toEqual([]);
});

test('P32 · jours de salle, même aucun', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-jeudi-repos'));
  await bouton(page, 'Réglages').click();
  for (const j of ['lundi', 'mardi', 'mercredi', 'vendredi', 'samedi']) await bouton(page, j, true).click();
  expect((await lire(page)).joursDeSalle).toEqual([]);
  await bouton(page, 'Retour').click();
  await attendreAccueil(page);
  await expect(bouton(page, 'Maintenant')).toBeVisible();
  await bouton(page, 'Calendrier').click();
  await expect(page.getByText('Pas de jour libre cette semaine')).toBeVisible();
});

test('P33 · 3 ou 4 séances', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Réglages').click();
  await page.getByRole('radio', { name: '3', exact: true }).click();
  await recharger(page);
  await bouton(page, 'Réglages').click();
  await expect(page.getByRole('radio', { name: '3', exact: true })).toBeChecked();
  expect((await lire(page)).formules).toEqual([{ lundi: '2026-12-21', formule: 3 }]);
});

test('P34 · mes haltères', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Réglages').click();
  await bouton(page, /Mes haltères/).click();
  const champ = page.getByLabel('Autre poids en kilos');
  for (const mauvais of ['', '0', 'abc', '-3', '100']) {
    await champ.fill(mauvais);
    await expect(bouton(page, 'Ajouter'), `« ${mauvais} » refusé`).toBeDisabled();
  }
  await champ.fill('7,25');
  await bouton(page, 'Ajouter').click();
  await expect(bouton(page, '7,25 kg', true)).toHaveAttribute('aria-pressed', 'true');
  const actifs = page.locator('button[aria-pressed=true]');
  while ((await actifs.count()) > 1) await actifs.first().click();
  await expect(actifs).toBeDisabled();
  await recharger(page);
  await attendreAccueil(page);
  const e = await lire(page);
  expect(e.materiel.halteres).toHaveLength(1);
  for (const [id, x] of Object.entries(e.etats)) if (x.charge.type === 'halteres') expect(e.materiel.halteres, id).toContain(x.charge.g);
});

test('P35 · plus petit disque et matériel', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Réglages').click();
  await bouton(page, /Mon plus petit disque/).click();
  await bouton(page, '1,25 kg', true).click();
  await bouton(page, /Mon matériel/).click();
  const barre = page.getByLabel(/Barre droite/);
  for (const mauvais of ['abc', '-5', '999', '']) {
    await barre.fill(mauvais);
    await barre.blur();
    await expect(barre, `« ${mauvais} » refusé`).toHaveValue('20');
  }
  await barre.fill('15');
  await barre.blur();
  await page.getByRole('radio', { name: 'À disques' }).nth(1).click();
  await expect.poll(async () => Object.values((await lire(page)).materiel.machines).length).toBe(2);
  await recharger(page);
  const m = (await lire(page)).materiel;
  expect(m.plusPetitDisque).toBe(1250);
  expect(m.barres.droite).toBe(15000);
  expect(Object.values(m.machines).filter((x) => x.type === 'disques')).toHaveLength(2);
});

test('P46 · abduction au pendule : dans « Mes exercices », avec sa fiche ; l’abduction machine reste dans la bibliothèque', async ({
  page,
}) => {
  await ouvrir(page, scenario('jour-1'));
  await page.getByRole('navigation').getByText('Exercices').click();
  const noms = await page.locator('.defile > *').allInnerTexts();
  const biblio = noms.findIndex((t) => /^la bibliothèque$/i.test(t));
  const place = (nom: string) => noms.findIndex((t) => t.startsWith(nom));
  expect(place('Abduction au pendule')).toBeGreaterThan(0);
  expect(place('Abduction au pendule')).toBeLessThan(biblio);
  expect(place('Abduction machine')).toBeGreaterThan(biblio);
  await page.getByText('Abduction au pendule').click();
  await page.getByText(/Plus de détails/).click();
  await expect(page.getByText(/12.*15.*par jambe/).first()).toBeVisible();
  await expect(page.getByText(/rouleau à l'extérieur de la cuisse/)).toBeVisible();
});

/** La semaine : calendrier, séance manquée, bilan, focus, séance en plus. */
import { type Page, expect, test } from '@playwright/test';
import { nouvelleApp } from '../src/moteur/etat';
import { seanceEnPlus } from '../src/moteur/seanceEnPlus';
import { ecrireFichier } from '../src/stockage/donnees';
import { faire, fairePlan } from '../tests/scenarios';
import { attendreAccueil, bouton, derouler, ecouterErreurs, lire, ouvrir, recharger, rouvrirLe, scenario } from './outils';

const DEPART = '2026-12-07';

test('P15 · jour de repos : faire la prochaine séance maintenant', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-jeudi-repos'));
  await expect(page.getByText('Jour de repos')).toBeVisible();
  await expect(page.getByText('Ven 18 · Fessiers B')).toBeVisible();
  await bouton(page, 'Maintenant').click();
  await expect(page.getByText(/Échauffement/).first()).toBeVisible();
});

test('P15 · jour déconseillé : avertie, jamais bloquée', async ({ page }) => {
  await ouvrir(page, { date: '2026-12-15', etat: ecrireFichier(fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-14')) });
  await bouton(page, 'Calendrier').click();
  await bouton(page, /Fessiers B/).click();
  await bouton(page, 'La faire maintenant').click();
  await expect(page.getByText('Fessiers deux jours de suite : vas-y doucement.')).toBeVisible();
});

test('P16 · séance manquée : décalée', async ({ page }) => {
  await ouvrir(page, scenario('seance-manquee'));
  await expect(page.getByText("Fessiers B n'a pas été faite vendredi.")).toBeVisible();
  await bouton(page, 'Oui').click();
  await expect(bouton(page, 'Démarrer')).toBeVisible();
  await recharger(page);
  await expect(page.getByText(/n'a pas été faite/)).toHaveCount(0);
  expect((await lire(page)).decisions).toEqual([{ lundi: '2026-12-14', seance: 'fessiers-b', date: '2026-12-19' }]);
});

test('P16 · séance manquée : sautée', async ({ page }) => {
  await ouvrir(page, scenario('seance-manquee'));
  await bouton(page, 'Non').click();
  await recharger(page);
  await attendreAccueil(page);
  await expect(page.getByText(/n'a pas été faite/)).toHaveCount(0);
  await bouton(page, 'Calendrier').click();
  await expect(page.getByText('Sautée, sans rattrapage')).toBeVisible();
});

test('P17 · calendrier : mois, séance passée, séance prévue', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Tout voir').click();
  await expect(page.getByRole('heading', { name: 'Décembre 2026' })).toBeVisible();
  await bouton(page, 'Lun 14 déc. : séance faite').click();
  await expect(page.getByText('Séance enregistrée. Elle ne change plus.')).toBeVisible();
  await expect(page.getByText('Ressenti : bien')).toBeVisible();
  await bouton(page, 'Retour').click();
  await bouton(page, 'Mois suivant').click();
  await expect(page.getByRole('heading', { name: 'Janvier 2027' })).toBeVisible();
  await bouton(page, 'Mois précédent').click();
  await bouton(page, /Fessiers B/).click();
  await expect(page.getByText('Prévue · peut encore changer.')).toBeVisible();
});

test('P17 · deux séances le même jour : les deux restent consultables, même le mois suivant', async ({ page }) => {
  let a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-14');
  a = faire(a, '2026-12-14', seanceEnPlus(a, '2026-12-14', 'bras'), 'facile', '2-4', true);
  a = faire(a, '2026-12-14', seanceEnPlus(a, '2026-12-14', 'dos'), 'dur', '2-4', true);
  await ouvrir(page, { date: '2026-12-15', etat: ecrireFichier(a) });
  await bouton(page, 'Calendrier').click();
  await bouton(page, 'Lun 14 déc. : séance faite').click();
  await expect(page.getByText('Fessiers A')).toBeVisible();
  await expect(page.getByText('Ressenti : facile')).toBeVisible();
  await expect(page.getByText('Ressenti : dur')).toBeVisible();
});

test('P18 · séance en plus', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-jeudi-repos'));
  await bouton(page, '+ Faire une séance en plus').click();
  await expect(bouton(page, 'Démarrer')).toBeDisabled();
  await bouton(page, 'Bras').click();
  await expect(page.getByText(/2 exercices/)).toBeVisible();
  await bouton(page, 'Démarrer').click();
  await expect(page.getByText(/Échauffement/).first()).toBeVisible();
  await bouton(page, 'Quitter la séance').click();
  await bouton(page, 'Arrêter', true).click();
  await attendreAccueil(page);
  expect((await lire(page)).journal).toHaveLength(4);
});

test('P19 · focus du jour : annoncé partout, appliqué à la séance', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await page.getByRole('navigation').getByText('Mon corps').click();
  await bouton(page, 'Focus du jour').click();
  await bouton(page, 'Dos', true).click();
  await bouton(page, 'Valider').click();
  await page.getByRole('navigation').getByText('Accueil').click();
  await bouton(page, /Séance ajustée/).click();
  const texte = await page.getByRole('dialog').getByRole('listitem').innerText();
  expect(texte).toMatch(/^Focus du jour : /);
  await bouton(page, 'Compris').click();
  // Le détail de la séance montre la même chose que l'accueil
  await page.getByRole('heading', { name: 'Haut du corps' }).click();
  await expect(page.getByText(texte)).toBeVisible();
  await bouton(page, 'Démarrer').click();
  const film = await page.evaluate(() => localStorage.getItem('biche-inshape:seance-en-cours'));
  expect(film).toContain('Focus du jour');
});

test('P20 · ma biche', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Voir ma biche').click();
  await expect(page.getByText('Palier 2 sur 25')).toBeVisible();
  await bouton(page, 'Voir la biche de la semaine 1').click();
  await expect(page.getByText('Semaine 1, déjà atteinte.')).toBeVisible();
  await expect(page.getByLabel('Semaine 3, pas encore atteinte')).toBeVisible();
  await expect(bouton(page, 'Voir la biche de la semaine 3')).toHaveCount(0);
});

test('P21 · bilan de la semaine 13', async ({ page }) => {
  await ouvrir(page, scenario('semaine-13'));
  await bouton(page, /Sur quoi tu veux insister/).click();
  await expect(bouton(page, 'Valider')).toBeDisabled();
  await bouton(page, 'Bras').click();
  await bouton(page, 'Dos', true).click();
  await bouton(page, 'Abdos').click(); // une 3e zone n'est pas prise
  await bouton(page, 'Valider').click();
  await expect(page.getByText('Sur quoi tu veux insister ?')).toHaveCount(0);
  expect((await lire(page)).zonesBilan).toEqual(['bras', 'dos']);
});

for (const oui of [true, false]) {
  test(`P22 · semaine légère proposée : ${oui ? 'Oui' : 'Non merci'}`, async ({ page }) => {
    const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-16', 'dur');
    await ouvrir(page, { date: '2026-12-17', etat: ecrireFichier(a) });
    await expect(page.getByText('3 séances dures de suite. On souffle un peu ?')).toBeVisible();
    await bouton(page, oui ? 'Oui' : 'Non merci').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await recharger(page);
    await attendreAccueil(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await lire(page)).semainesLegeres).toEqual(oui ? ['2026-12-21'] : []);
    await rouvrirLe(page, '2026-12-21');
    await page.getByRole('heading', { name: 'Fessiers A' }).or(page.getByRole('dialog')).first().waitFor();
    await expect(page.getByRole('dialog'), 'la question ne revient pas le lundi').toHaveCount(0);
    await page.getByRole('heading', { name: 'Fessiers A' }).click();
    await expect(page.getByText('Allégée')).toHaveCount(oui ? 1 : 0);
  });
}

test('P23 · fin du programme', async ({ page }) => {
  const erreurs = ecouterErreurs(page);
  await ouvrir(page, scenario('12-mois'));
  await expect(page.getByText('25 semaines, mission accomplie')).toBeVisible();
  await bouton(page, 'Mon calendrier').click();
  await expect(page.getByText('Programme terminé · 25 semaines')).toBeVisible();
  await bouton(page, 'Mois précédent').click();
  await bouton(page, /séance faite/)
    .first()
    .click();
  await expect(page.getByText('Séance enregistrée.')).toBeVisible();
  await bouton(page, 'Retour').click();
  await bouton(page, 'Retour').click();
  for (const onglet of ['Mon corps', 'Exercices', 'Notes', 'Accueil']) await page.getByRole('navigation').getByText(onglet).click();
  expect(erreurs).toEqual([]);
});

test('P23 · après le programme, la séance en plus reste possible', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install({ time: new Date('2027-12-06T18:00:00') });
  await ouvrir(page, scenario('12-mois'));
  await bouton(page, /séance en plus/i).click();
  await bouton(page, 'Fessiers').click();
  await bouton(page, 'Démarrer').click();
  await derouler(page);
  await expect(page.getByText('25 semaines, mission accomplie')).toBeVisible();
  expect((await lire(page)).journal.at(-1)).toMatchObject({ date: '2027-12-06', enPlus: true });
});

test('P24 · retour après 5 semaines', async ({ page }) => {
  await ouvrir(page, scenario('pause-5-semaines'));
  await expect(page.getByText(/retard|rattrap/i)).toHaveCount(0);
  await page.getByRole('heading', { name: 'Fessiers A' }).click();
  await expect(page.getByText('Allégée')).toBeVisible();
});

test('P25 · mon corps', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await page.getByRole('navigation').getByText('Mon corps').click();
  await expect(page.getByText('Récap de la semaine 2')).toBeVisible();
  await expect(page.getByRole('img', { name: /Silhouette de dos : fessiers (très sollicités|bien|moyen)/ })).toBeVisible();
  await ouvrir(page, scenario('avant-depart'));
  await page.getByRole('navigation').getByText('Mon corps').click();
  await expect(page.getByText('Le récap commence avec ta première séance.')).toBeVisible();
});

test('P26 · rappel du dimanche', async ({ page }) => {
  await ouvrir(page, {
    ...scenario('semaine-2-jeudi-repos'),
    date: '2026-12-13',
    etat: ecrireFichier(fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-12')),
  });
  await expect(page.getByText('pense à exporter une copie')).toBeVisible();
  await bouton(page, 'Exporter').click();
  await expect(page.getByRole('heading', { name: 'Réglages' })).toBeVisible();
  await bouton(page, 'Retour').click();
  await expect(page.getByText('pense à exporter une copie')).toHaveCount(0);
});

test('P17 · la durée affichée est la même sur l’accueil, dans le calendrier et dans le détail', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi')); // Haut du corps, semaine 2
  await expect(page.getByText('≈ 45 min').first()).toBeVisible();
  await page.getByText('Tout voir').click();
  await expect(page.getByText("Aujourd'hui · ≈ 45 min")).toBeVisible();
  await page.getByText('Mer 16 · Haut du corps').click();
  await expect(page.getByText('≈ 45 min')).toBeVisible();
});

/** Les jours en pointillés du calendrier, du mois affiché et du suivant. */
async function joursPrevusPlusTard(page: Page): Promise<string[]> {
  const jours = page.getByRole('img', { name: /séance prévue si tu gardes ce rythme/ });
  await expect(page.getByRole('heading', { name: 'Calendrier' })).toBeVisible();
  const lire = () => jours.evaluateAll((l) => l.map((x) => x.getAttribute('aria-label')!.split(' :')[0]!));
  const res = await lire();
  await bouton(page, 'Mois suivant').click();
  return [...res, ...(await lire())];
}

test("P45 · calendrier : les 4 prochaines semaines, et elles suivent les jours de salle et l'ordre des séances", async ({ page }) => {
  const erreurs = ecouterErreurs(page);
  await ouvrir(page, scenario('semaine-2-mercredi')); // mercredi 16 décembre, semaine 2
  await page.getByText('Tout voir').click();
  await expect(page.getByText('Si tu gardes ce rythme')).toBeVisible();
  for (const n of [3, 4]) await expect(page.getByLabel(`Semaine ${n} du programme`)).toBeVisible();
  const avant = await joursPrevusPlusTard(page);
  expect(avant).toEqual([21, 23, 25, 28, 30, 1, 4, 6, 8, 11, 13, 15].map((j) => expect.stringMatching(new RegExp(`\\D${j}\\D`))));
  // Mardi, jeudi, samedi à la place : toutes les semaines à venir bougent
  await bouton(page, 'Retour').click();
  await bouton(page, 'Réglages').click();
  for (const j of ['lundi', 'mercredi', 'vendredi', 'jeudi']) await bouton(page, j).click();
  await bouton(page, 'Retour').click();
  await bouton(page, 'Calendrier').click(); // mercredi est devenu un jour de repos
  const apres = await joursPrevusPlusTard(page);
  expect(apres.map((j) => j.slice(0, 3))).toEqual(Array.from({ length: 4 }, () => ['Mar', 'Jeu', 'Sam']).flat());
  expect(erreurs).toEqual([]);
});

test("P45 · semaine d'essai : les séances de l'essai, puis le vrai programme à partir de sa date", async ({ page }) => {
  await ouvrir(page, scenario('essai-en-cours')); // mercredi 2 décembre, vrai départ le 7
  await bouton(page, 'Calendrier').click();
  const l = await joursPrevusPlusTard(page);
  expect(l[0]).toMatch(/\D7\D/);
  expect(l).toHaveLength(11); // semaine 1 : 2 séances, puis 3 par semaine
});

test('P49 · 3 semaines de suite : progression, séance arrêtée, manquée puis décalée, app fermée en pleine séance', async ({ page }) => {
  test.setTimeout(300_000);
  const erreurs = ecouterErreurs(page);
  await page.clock.install({ time: new Date('2026-12-07T18:00:00') });
  await ouvrir(page, { date: DEPART, etat: ecrireFichier(nouvelleApp(DEPART)) });
  const faireSeance = async (date: string) => {
    await rouvrirLe(page, date);
    await bouton(page, 'Démarrer').click();
    await derouler(page);
    await attendreAccueil(page);
  };
  const etat = async () => (await lire(page)).etats;
  // Semaine 1 : lundi et vendredi, tout est fait
  await faireSeance('2026-12-07');
  const apresS1 = await etat();
  await faireSeance('2026-12-11');
  // Semaine 2, lundi : arrêtée au milieu, ce qui est fait est gardé
  await rouvrirLe(page, '2026-12-14');
  await bouton(page, 'Démarrer').click();
  await derouler(page, /Hip thrust machine[\s\S]*Série terminée/);
  await bouton(page, 'Quitter la séance').click();
  await bouton(page, 'Arrêter', true).click();
  await derouler(page);
  let e = await lire(page);
  expect(e.journal).toHaveLength(3);
  expect(e.journal[2]!.exos.map((x) => x.faites > 0)).toEqual([true, false, false, false]);
  expect(e.etats['step-up-banc-bas'], 'pas fait : rien ne bouge').toEqual(apresS1['step-up-banc-bas']);
  // Mercredi fait, vendredi manqué, décalé à samedi
  await faireSeance('2026-12-16');
  await rouvrirLe(page, '2026-12-19');
  await expect(page.getByText("Fessiers B n'a pas été faite vendredi.")).toBeVisible();
  await bouton(page, 'Oui').click();
  await bouton(page, 'Démarrer').click();
  await derouler(page);
  // Semaine 3, lundi : le téléphone ferme l'app en pleine séance, elle reprend et se termine
  await rouvrirLe(page, '2026-12-21');
  await bouton(page, 'Démarrer').click();
  await derouler(page, /Souffle un peu/);
  await recharger(page);
  await expect(page.getByText('Souffle un peu')).toBeVisible();
  await derouler(page);
  await attendreAccueil(page);
  // Rien de perdu, rien en double, et les répétitions ou la charge ont monté
  e = await lire(page);
  expect(e.journal.map((j) => [j.date, j.seance, j.semaine])).toEqual([
    ['2026-12-07', 'fessiers-a', 1],
    ['2026-12-11', 'haut-du-corps', 1],
    ['2026-12-14', 'fessiers-a', 2],
    ['2026-12-16', 'haut-du-corps', 2],
    ['2026-12-19', 'fessiers-b', 2],
    ['2026-12-21', 'fessiers-a', 3],
  ]);
  const rdl = e.journal.flatMap((j) => j.exos.filter((x) => x.exo === 'rdl-halteres' && x.faites > 0).map((x) => x.series.at(-1)!));
  expect(rdl).toHaveLength(3);
  const effort = (s: (typeof rdl)[number]) => (s.charge.type === 'halteres' ? s.charge.g : 0) * 100 + s.cible;
  expect(effort(rdl[2]!)).toBeGreaterThan(effort(rdl[0]!));
  expect(erreurs).toEqual([]);
});

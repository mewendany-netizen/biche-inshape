/** Faire une séance, du début à la fin. */
import { type Page, expect, test } from '@playwright/test';
import { EXERCICES } from '../src/moteur/exercices';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { type Film, nouveauFilm } from '../src/moteur/film';
import { planDeLaSemaine } from '../src/moteur/plan';
import { preparer } from '../src/moteur/preparation';
import { ajouterJours } from '../src/moteur/rythme';
import { semaineReelle } from '../src/moteur/semaine';
import { ecrireFichier } from '../src/stockage/donnees';
import { faire, fairePlan } from '../tests/scenarios';
import { attendreAccueil, bouton, derouler, ecouterErreurs, lire, ouvrir, recharger, rouvrirLe, scenario } from './outils';

const DEPART = '2026-12-07';
const horloge = (page: Page, date: string) => page.clock.install({ time: new Date(`${date}T18:00:00`) });
const duPlan = (a: EtatApp, date: string, id: string) => planDeLaSemaine(a, date).find((p) => p.seance.id === id)!.seance;
/** Séance déjà lancée, à l'étape voulue. */
const enCours = (a: EtatApp, date: string, id: string, semaine: number, etape: (f: Film) => Film['etape']) => {
  const f = nouveauFilm(a, duPlan(a, date, id), semaine, date, Date.parse(`${date}T18:00:00`));
  return JSON.stringify({ ...f, etape: etape(f) });
};
const rang = (f: Film, exo: string) => f.preparee.exos.findIndex((x) => x.item.exo === exo);

test('P05 · la première séance, du début à la fin', async ({ page }) => {
  test.setTimeout(90_000);
  const erreurs = ecouterErreurs(page);
  await horloge(page, DEPART);
  await ouvrir(page, { date: DEPART, etat: ecrireFichier(nouvelleApp(DEPART)) });
  await bouton(page, 'Démarrer').click();
  const vus = (await derouler(page)).join('\n');
  for (const t of [
    'Échauffement',
    'Série terminée',
    'Tu aurais pu en faire combien de plus',
    'Souffle un peu',
    "Comment c'était",
    'Et chaque exo',
    'Muscles travaillés aujourd’hui'.replace('’', "'"),
  ])
    expect(vus.toLowerCase()).toContain(t.toLowerCase());
  // La 1re série de la séance test dit « Test » : « à vide » était faux à côté de « 1 cran »
  expect(vus).toContain('Série test finie');
  expect(vus.toLowerCase()).not.toContain('série à vide');
  // Fessiers : 1 min 30 de repos partout, jamais plus
  const repos = [...vus.matchAll(/sur (\d+:\d+)/g)].map((m) => m[1]);
  expect(new Set(repos)).toEqual(new Set(['1:30']));
  await attendreAccueil(page);
  await expect(page.getByText('Séance faite !')).toBeVisible();
  const e = await lire(page);
  expect(e.journal).toHaveLength(1);
  expect(e.journal[0]).toMatchObject({ date: DEPART, seance: 'fessiers-a', ressenti: 'bien', semaine: 1 });
  for (const x of e.journal[0]!.exos) expect(x.faites, x.exo).toBe(x.prevues);
  expect(erreurs).toEqual([]);
});

test('P05 · double appui sur « Valider » : une seule séance enregistrée', async ({ page }) => {
  test.setTimeout(60_000);
  await horloge(page, DEPART);
  await ouvrir(page, { date: DEPART, etat: ecrireFichier(nouvelleApp(DEPART)) });
  await bouton(page, 'Démarrer').click();
  await derouler(page, /Et chaque exo/);
  await bouton(page, 'Valider').dblclick();
  // Le 2e appui peut tomber sur « Retour à l'accueil », au même endroit : ce qui compte, c'est le journal.
  await expect(page.getByText("Muscles travaillés aujourd'hui").or(page.getByText('Séance faite !'))).toBeVisible();
  await recharger(page);
  expect((await lire(page)).journal).toHaveLength(1);
});

for (const [nom, date, id, semaine, attendu] of [
  ['approche, superset, planche', '2027-03-13', 'poussee', 14, /approche|Planche|gêne au bas-ventre/i],
  ['dropset', '2027-03-12', 'fessiers-b', 14, /dropset/i],
  ['finisher bras', '2026-12-21', 'fessiers-a', 3, /Dernier effort/i],
] as const) {
  test(`P06 · séance complète avec ${nom}`, async ({ page }) => {
    test.setTimeout(120_000);
    const erreurs = ecouterErreurs(page);
    const a = fairePlan(nouvelleApp(DEPART), DEPART, ajouterJours(date, -1));
    await horloge(page, date);
    await ouvrir(page, { date, etat: ecrireFichier(a) });
    expect(duPlan(a, date, id)).toBeTruthy();
    await bouton(page, 'Démarrer').click();
    const vus = (await derouler(page)).join('\n');
    expect(vus).toMatch(attendu);
    const e = await lire(page);
    expect(e.journal).toHaveLength(a.journal.length + 1);
    const j = e.journal[e.journal.length - 1]!;
    expect(j).toMatchObject({ seance: id, semaine });
    for (const x of j.exos) expect(x.faites, x.exo).toBe(x.prevues);
    expect(erreurs).toEqual([]);
  });
}

test('P07 · repos : pause, fin toute seule, passer', async ({ page }) => {
  await horloge(page, '2026-12-16');
  const s = scenario('repos-10-min');
  await ouvrir(page, s);
  const chrono = page.getByRole('timer');
  await expect(chrono).toHaveText(/^(10:00|9:5\d)$/);
  await page.clock.runFor(500); // le chrono est lancé
  await page.clock.fastForward(60_000);
  await expect(chrono).toHaveText(/^(9:00|8:5\d)$/);
  await bouton(page, 'Pause').click();
  const fige = await chrono.innerText();
  await page.clock.fastForward(120_000);
  await expect(chrono).toHaveText(fige);
  await bouton(page, 'Reprendre').click();
  await page.clock.runFor(500); // le chrono repart
  await page.clock.fastForward(9 * 60_000 + 1000);
  await expect(bouton(page, 'Série terminée')).toBeVisible();
  await bouton(page, 'Série terminée').click();
  await bouton(page, 'Passer').click();
  await expect(bouton(page, 'Série terminée')).toBeVisible();
});

test("P07 · le téléphone s'endort pendant le repos : le chrono reste juste", async ({ page }) => {
  // Téléphone endormi : l'heure avance, mais l'horloge interne de la page (performance.now) s'arrête.
  await page.addInitScript(() => {
    const vraie = Date.now.bind(Date);
    const w = window as unknown as { dormir: (ms: number) => void };
    let avance = 0;
    Date.now = () => vraie() + avance;
    w.dormir = (ms) => {
      avance += ms;
    };
  });
  await ouvrir(page, scenario('repos-10-min'));
  await expect(page.getByRole('timer')).toHaveText(/^(10:00|9:5\d)$/);
  await page.evaluate(() => (window as unknown as { dormir: (ms: number) => void }).dormir(5 * 60_000));
  await expect(page.getByRole('timer')).toHaveText(/^4:\d\d$/);
});

/** L'app est fermée, le temps passe, elle est rouverte. */
async function poserHeure(page: Page, ms: number) {
  const url = page.url();
  await page.waitForTimeout(150);
  await page.goto('about:blank');
  await page.clock.fastForward(ms);
  await page.goto(url);
}

test('P07 · app fermée puis rouverte pendant le repos : le chrono ne repart pas de zéro', async ({ page }) => {
  await horloge(page, '2026-12-16');
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, 'Série terminée').click();
  await expect(page.getByText('Souffle un peu')).toBeVisible();
  const lu = async () => {
    const [m, s] = (await page.getByRole('timer').innerText()).split(':').map(Number) as [number, number];
    return m * 60 + s;
  };
  const debut = await lu();
  await page.clock.runFor(60_000);
  await recharger(page);
  await expect(page.getByText('Souffle un peu')).toBeVisible();
  expect(await lu()).toBeLessThanOrEqual(debut - 55);
  // En pause : fermée puis rouverte, elle est toujours en pause au même temps
  await bouton(page, 'Pause').click();
  const fige = await lu();
  await page.clock.fastForward(120_000);
  await recharger(page);
  await expect(bouton(page, 'Reprendre')).toBeVisible();
  expect(await lu()).toBe(fige);
  // Rouverte bien après la fin : la série suivante est là
  await bouton(page, 'Reprendre').click();
  await page.clock.runFor(500);
  await poserHeure(page, 10 * 60_000);
  await expect(bouton(page, 'Série terminée')).toBeVisible();
});

test('P08 · gainage latéral : un côté puis l’autre, tout seul', async ({ page }) => {
  const date = '2026-12-18';
  const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-17');
  await horloge(page, date);
  await ouvrir(page, {
    date,
    etat: ecrireFichier(a),
    film: enCours(a, date, 'fessiers-b', 2, (f) => ({ t: 'serie', exo: rang(f, 'gainage-lateral') })),
  });
  await bouton(page, /Lancer le chrono/).click();
  await expect(page.getByText('Prête ?')).toBeVisible();
  await page.clock.runFor(3100);
  await expect(page.getByRole('heading', { name: 'Côté droit' })).toBeVisible();
  await page.clock.runFor(20_200);
  await expect(page.getByRole('heading', { name: 'Change de côté' })).toBeVisible();
  await page.clock.runFor(5100);
  await expect(page.getByRole('heading', { name: 'Côté gauche' })).toBeVisible();
  await page.clock.runFor(25_000);
  await expect(page.getByText(/Tu aurais pu en faire combien de plus|Souffle un peu/)).toBeVisible();
});

const PHASES = [
  ['avant de lancer', 0, 'Lancer le chrono'],
  ['pendant « 3, 2, 1 »', 1, 'Prête ?'],
  ['pendant le côté droit', 5000, 'Côté droit'],
  ['pendant « Change de côté »', 23_500, 'Côté gauche dans'],
  ['pendant le côté gauche', 30_000, 'Côté gauche'],
] as const;
for (const [quand, ms, texte] of PHASES) {
  test(`P44 · « Passer » un exercice en secondes, ${quand} : la suite arrive tout de suite`, async ({ page }) => {
    const date = '2026-12-18';
    const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-17');
    await horloge(page, date);
    await ouvrir(page, {
      date,
      etat: ecrireFichier(a),
      film: enCours(a, date, 'fessiers-b', 2, (f) => ({ t: 'serie', exo: rang(f, 'gainage-lateral') })),
    });
    if (ms > 0) await bouton(page, /Lancer le chrono/).click();
    if (ms > 1) for (let t = 0; t < ms; t += 500) await page.clock.runFor(500);
    await expect(page.getByText(texte).first()).toBeVisible();
    await bouton(page, 'Passer').click();
    await expect(page.getByText('Souffle un peu')).toHaveCount(0);
    await expect(page.getByText(/Série terminée|Lancer le chrono|Comment c'était/i).first()).toBeVisible();
    const film = await page.evaluate(() => JSON.parse(localStorage.getItem('biche-inshape:seance-en-cours')!));
    const k = film.preparee.exos.findIndex((x: { item: { exo: string } }) => x.item.exo === 'gainage-lateral');
    expect(film.deroulements[k].reponses).toHaveLength(0); // pas comptée comme faite
  });
}

test('P44 · « Passer » pendant un échauffement chronométré, avant et pendant le chrono', async ({ page }) => {
  await horloge(page, '2026-12-16');
  await ouvrir(page, scenario('semaine-2-mercredi')); // Haut du corps : « Cercles de bras », 20 s
  await bouton(page, 'Démarrer').click();
  await expect(page.getByRole('heading', { name: /Cercles de bras/ })).toBeVisible();
  await bouton(page, /Lancer le chrono/).click();
  await expect(page.getByText('Prête ?')).toBeVisible();
  for (let i = 0; i < 10; i++) await page.clock.runFor(500);
  await expect(page.getByText(/secondes · sur 20/)).toBeVisible();
  await bouton(page, 'Passer').click();
  await expect(page.getByRole('heading', { name: /Rotation du buste/ })).toBeVisible();
});

test('P44 · texte agrandi à 150 % : « Passer » reste visible à chaque étape du chrono', async ({ page }) => {
  await page.setViewportSize({ width: 250, height: 445 });
  const date = '2026-12-18';
  const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-17');
  await horloge(page, date);
  await ouvrir(page, {
    date,
    etat: ecrireFichier(a),
    film: enCours(a, date, 'fessiers-b', 2, (f) => ({ t: 'serie', exo: rang(f, 'gainage-lateral') })),
  });
  await expect(bouton(page, 'Passer')).toBeInViewport({ ratio: 1 });
  await bouton(page, /Lancer le chrono/).click();
  for (const texte of ['Prête ?', 'Côté droit', 'Change de côté', 'Côté gauche']) {
    for (
      let n = 0;
      n < 80 &&
      !(await page
        .getByRole('heading', { name: texte })
        .or(page.getByText(texte, { exact: true }))
        .count());
      n++
    )
      await page.clock.runFor(500);
    await expect(bouton(page, 'Passer'), texte).toBeInViewport({ ratio: 1 });
    await expect(bouton(page, 'Pause'), texte).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `test-results/${texte.replace(/\W/g, '')}.png` });
    if (texte === 'Prête ?') await page.clock.runFor(3100);
  }
});

test('P44 · une séance entière en passant tous les chronos : jamais bloquée', async ({ page }) => {
  test.setTimeout(120_000);
  const erreurs = ecouterErreurs(page);
  const date = '2026-12-18';
  const a = fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-17');
  await horloge(page, date);
  await ouvrir(page, { date, etat: ecrireFichier(a) });
  await bouton(page, 'Démarrer').click();
  const vus = (await derouler(page, undefined, { passer: true })).join('\n');
  expect(vus).toContain('Lancer le chrono');
  expect(vus).not.toContain('Prête ?');
  const j = (await lire(page)).journal.at(-1)!;
  for (const x of j.exos) expect(x.faites, x.exo).toBe(x.exo === 'gainage-lateral' ? 0 : x.prevues);
  expect(erreurs).toEqual([]);
});

test('P09 · arrêter avant la première série : pas comptée', async ({ page }) => {
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Démarrer').click();
  await bouton(page, 'Quitter la séance').click();
  await expect(page.getByText("Rien n'a encore été fait")).toBeVisible();
  await bouton(page, 'Continuer').click();
  await expect(page.getByText(/Échauffement/).first()).toBeVisible();
  await bouton(page, 'Quitter la séance').click();
  await bouton(page, 'Arrêter', true).click();
  await attendreAccueil(page);
  expect((await lire(page)).journal).toHaveLength(3);
  await expect(bouton(page, 'Démarrer')).toBeVisible();
});

test('P09 · arrêter après une série : ce qui est fait est gardé', async ({ page }) => {
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, 'Série terminée').click();
  await bouton(page, 'Passer').click();
  await bouton(page, 'Quitter la séance').click();
  await bouton(page, 'Arrêter', true).click();
  await bouton(page, 'Dur').click();
  await bouton(page, 'Continuer').click();
  await bouton(page, 'Passer').click();
  await bouton(page, "Retour à l'accueil").click();
  const j = (await lire(page)).journal;
  expect(j).toHaveLength(4);
  expect(j[3]!.exos.map((x) => x.faites)).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
});

test('P09 · la croix marche aussi pendant un chrono', async ({ page }) => {
  await horloge(page, '2026-12-16');
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await bouton(page, 'Démarrer').click();
  await derouler(page, /Lancer le chrono/);
  await bouton(page, /Lancer le chrono/).click();
  await page.clock.runFor(3500);
  await expect(page.getByText("L'écran passe tout seul à la suite.")).toBeVisible();
  await bouton(page, 'Quitter la séance').click();
  await expect(page.getByRole('dialog', { name: 'Arrêter la séance' })).toBeVisible();
  await bouton(page, 'Arrêter', true).click();
  await attendreAccueil(page);
});

test('P09 · la croix marche aussi sur l’essai de traction', async ({ page }) => {
  const s = scenario('en-seance');
  const f = JSON.parse(s.film!) as Film;
  await ouvrir(page, { ...s, film: JSON.stringify({ ...f, etape: { t: 'essai-traction' } }) });
  await expect(page.getByRole('heading', { name: '1 traction sans aide ?' })).toBeVisible();
  await bouton(page, 'Quitter la séance').click();
  await expect(page.getByRole('dialog', { name: 'Arrêter la séance' })).toBeVisible();
});

test('P10 · app fermée en pleine séance : reprise au même endroit', async ({ page }) => {
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, 'Série terminée').click();
  await bouton(page, 'Passer').click();
  const titre = await page.locator('h1').first().innerText();
  await expect(page.getByText('2/2')).toBeVisible();
  await recharger(page);
  await expect(page.getByRole('heading', { name: titre })).toBeVisible();
  await expect(page.getByText('2/2')).toBeVisible();
});

test('P10 · rouverte le lendemain : enregistrée une seule fois', async ({ page }) => {
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, 'Série terminée').click();
  await rouvrirLe(page, '2026-12-17');
  await attendreAccueil(page);
  await recharger(page);
  await attendreAccueil(page);
  const j = (await lire(page)).journal;
  expect(j).toHaveLength(4);
  expect(j[3]).toMatchObject({ date: '2026-12-16', seance: 'haut-du-corps' });
});

for (const [motif, nom] of [
  ['prise', 'La machine est prise'],
  ['douleur', "J'ai mal"],
  ['absent', 'Pas disponible dans ma salle'],
] as const) {
  test(`P11 · remplacer un exercice (${motif})`, async ({ page }) => {
    await ouvrir(page, scenario('en-seance'));
    const avant = await page.locator('h1').first().innerText();
    await bouton(page, 'Remplacer').click();
    await bouton(page, nom).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.locator('h1').first().innerText()).not.toBe(avant);
    const e = await lire(page);
    expect(e.indisponibles).toEqual(motif === 'absent' ? ['tirage-vertical'] : []);
    await recharger(page); // le remplacement est gardé
    expect(await page.locator('h1').first().innerText()).not.toBe(avant);
  });
}

test('P11 · plus aucun remplaçant : on peut passer l’exercice', async ({ page }) => {
  const s = scenario('en-seance');
  const a = { ...s.app, indisponibles: EXERCICES.filter((e) => e.zone === 'dos' && e.id !== 'tirage-vertical').map((e) => e.id) };
  await ouvrir(page, { ...s, etat: ecrireFichier(a) });
  await bouton(page, 'Remplacer').click();
  await bouton(page, 'La machine est prise').click();
  await bouton(page, 'Passer cet exercice').click();
  await expect(page.getByRole('heading', { name: 'Chest press machine' })).toBeVisible();
});

test('P12 · le « i » pendant la séance', async ({ page }) => {
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, "Plus d'infos sur l'exercice").click();
  const f = page.getByRole('dialog');
  await expect(f.getByText('Cuisses bien calées sous les boudins')).toBeVisible();
  await expect(f.getByRole('img', { name: 'Position de départ' })).toBeVisible();
  await expect(f.getByText(/2 séries de 10 à 12/)).toBeVisible(); // dos et pecs : 10 à 12 en semaines 1-2
  await bouton(page, 'Compris').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('P13 · « Je n’ai pas ce disque »', async ({ page }) => {
  await ouvrir(page, scenario('charges-lourdes-barre'));
  await expect(page.getByText(/21,25 kg de chaque côté/)).toBeVisible();
  await bouton(page, "Je n'ai pas ce disque").click();
  await expect(page.getByText(/21,25 kg de chaque côté/)).toHaveCount(0);
  await expect(page.getByText(/kg de chaque côté/).first()).toBeVisible();
  expect((await lire(page)).materiel.plusPetitDisque).toBe(2500);
});

test('P13 · « Je n’ai pas d’élastique plus fin »', async ({ page }) => {
  // On avance jusqu'à la première séance qui propose un élastique plus fin que la fois d'avant.
  let a = nouvelleApp(DEPART);
  let trouve: { date: string; id: string; semaine: number } | null = null;
  let precedent = -1;
  for (let d = DEPART; d < '2027-06-30' && !trouve; d = ajouterJours(d, 1)) {
    for (const p of planDeLaSemaine(a, d)) {
      if (p.statut !== 'aujourdhui') continue;
      const semaine = semaineReelle(a, d).semaineProgramme;
      const c = preparer(a, p.seance, semaine, d).exos.find((x) => x.item.exo === 'tractions-elastique')?.deroulement.series[0]?.charge;
      if (c?.type === 'elastique') {
        if (precedent >= 0 && c.niveau > precedent) {
          trouve = { date: d, id: p.seance.id, semaine };
          break;
        }
        precedent = c.niveau;
      }
      a = faire(a, d, p.seance);
    }
  }
  expect(trouve, 'un élastique plus fin est proposé un jour').not.toBeNull();
  const t = trouve!;
  await ouvrir(page, {
    date: t.date,
    etat: ecrireFichier(a),
    film: enCours(a, t.date, t.id, t.semaine, (f) => ({ t: 'serie', exo: rang(f, 'tractions-elastique') })),
  });
  const avant = await page.locator('#app').innerText();
  await bouton(page, "Je n'ai pas d'élastique plus fin").click();
  await expect.poll(() => page.locator('#app').innerText()).not.toBe(avant);
  expect((await lire(page)).etats['tractions-elastique']?.pasPlusFin).toBe(true);
});

test('P14 · passer le finisher', async ({ page }) => {
  test.setTimeout(90_000);
  const date = '2026-12-21';
  await horloge(page, date);
  await ouvrir(page, { date, etat: ecrireFichier(fairePlan(nouvelleApp(DEPART), DEPART, '2026-12-20')) });
  await bouton(page, 'Démarrer').click();
  await derouler(page, /Dernier effort !\n+7 min/);
  await bouton(page, 'Passer').click();
  await expect(page.getByText('Séance finie !')).toBeVisible();
  await derouler(page);
  const j = (await lire(page)).journal.at(-1)!;
  expect(j.exos.map((x) => x.faites === x.prevues)).toEqual(j.exos.map((_, k) => k < j.exos.length - 2));
  expect(j.exos.slice(-2).map((x) => x.faites)).toEqual([0, 0]);
});

test('P12 · le « i » et la fiche annoncent le même repos que le chrono : 1 min pour les bras, 1 min 30 pour les fessiers', async ({
  page,
}) => {
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, "Plus d'infos sur l'exercice").click();
  await expect(page.getByText('Repos : 1:30.')).toBeVisible();
  await ouvrir(page, scenario('semaine-2-mercredi'));
  for (const [exo, repos] of [
    ['RDL haltères', '1:30'],
    ['Curl incliné haltères', '1:00'],
  ] as const) {
    await page.getByRole('navigation').getByText('Exercices').click();
    await page.getByText(exo, { exact: true }).first().click();
    await page.getByText(/Plus de détails/).click();
    await expect(page.getByText(new RegExp(`repos ${repos}`))).toBeVisible();
    await bouton(page, 'Retour').click();
  }
});

for (const [nom, id, titre, consigne, muscle] of [
  ['en-seance-leg-extension', 'leg-extension', 'Leg extension', /tends les jambes sans à-coup/, 'Quadriceps'],
  ['en-seance-mollets', 'mollets-machine', 'Mollets assis', /laisse descendre les talons bien bas/, 'Mollets'],
  ['en-seance-leg-curl', 'leg-curl', 'Leg curl', /Plie complètement sans décoller les hanches/, 'Ischios'],
] as const) {
  test(`P47 · ${titre} : dernier exercice, avec son « i », jusqu’aux muscles travaillés`, async ({ page }) => {
    await horloge(page, scenario(nom).date);
    await ouvrir(page, scenario(nom));
    await expect(page.getByText(titre).first()).toBeVisible();
    await bouton(page, "Plus d'infos").click();
    await expect(page.getByText(consigne)).toBeVisible();
    await bouton(page, 'Compris').click();
    const vus = await derouler(page, /Muscles travaillés aujourd'hui/i);
    expect(vus[vus.length - 1]).toContain(muscle);
    const x = (await lire(page)).journal.at(-1)!.exos.at(-1)!;
    expect(x.exo).toBe(id);
    expect(x.faites).toBe(x.prevues);
  });

  test(`P47 · ${titre} pas disponible : on le passe, et il ne revient plus`, async ({ page }) => {
    await ouvrir(page, scenario(nom));
    await bouton(page, 'Remplacer').click();
    await bouton(page, 'Pas disponible dans ma salle').click();
    await expect(page.getByText("Aucun exercice ne peut le remplacer aujourd'hui")).toBeVisible();
    await bouton(page, 'Passer cet exercice').click();
    await expect.poll(async () => (await lire(page)).indisponibles).toEqual([id]);
  });
}

test('P48 · en cas de douleur : arrêter, remplacer, consulter si elle persiste (« i », fiche, « Remplacer »)', async ({ page }) => {
  const conseil = /arrête et remplace l'exercice\. Si elle persiste, consulte un médecin ou un kiné/;
  await ouvrir(page, scenario('en-seance'));
  await bouton(page, "Plus d'infos").click();
  await expect(page.getByText(conseil)).toBeVisible();
  await bouton(page, 'Compris').click();
  await bouton(page, 'Remplacer').click();
  await expect(page.getByText(conseil)).toBeVisible();
  await ouvrir(page, scenario('semaine-2-mercredi'));
  await page.getByRole('navigation').getByText('Exercices').click();
  await bouton(page, /RDL haltères/).click();
  await page.getByText('i · Plus de détails').click();
  await expect(page.getByText(conseil)).toBeVisible();
});

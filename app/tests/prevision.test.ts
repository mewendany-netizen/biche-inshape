/** Les jours de salle prévus (cette semaine et les 4 suivantes) : toujours conformes aux règles, et ils s'adaptent. */
import { describe, expect, it } from 'vitest';
import { exercice } from '../src/moteur/bibliotheque';
import { commencerEssai } from '../src/moteur/essai';
import { type EntreeJournal, type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { avertissementDuJour, deciderSeanceManquee, planDeLaSemaine, seanceManquee } from '../src/moteur/plan';
import { SEMAINES_A_VENIR, faireSemblant, semainesAVenir, semainesAVenirPendantLEssai } from '../src/moteur/prevision';
import { changerJoursDeSalle } from '../src/moteur/reglages';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe } from '../src/moteur/rythme';
import { choisirFormule, semaineReelle } from '../src/moteur/semaine';
import { CHOIX_EN_PLUS, seanceEnPlus } from '../src/moteur/seanceEnPlus';
import type { Seance } from '../src/moteur/seances';

const D = '2027-01-04'; // un lundi
const jour = (w: number, j = 0) => ajouterJours(D, (w - 1) * 7 + j);

/** Vérification à part du moteur : ce que travaille une séance, faite ou prévue, et les 3 règles. */
interface Travail {
  date: DateISO;
  id: string;
  fessiers: boolean;
  bras: boolean;
}
const prevu = (s: Seance, date: DateISO): Travail => ({
  date,
  id: s.id,
  fessiers: s.id.startsWith('fessiers'),
  // Les bras en fin de séance Fessiers ne comptent pas (décision du 24/12)
  bras: !s.id.startsWith('fessiers') && s.blocs.some((b) => b.items.some((i) => exercice(i.exo).zone === 'bras')),
});
const fait = (j: EntreeJournal): Travail => ({
  date: j.date,
  id: j.enPlus ? 'en-plus' : j.seance,
  fessiers: j.seance.startsWith('fessiers') || (j.enPlus && j.exos.some((x) => x.faites > 0 && exercice(x.exo).zone === 'fessiers')),
  bras: !j.seance.startsWith('fessiers') && j.exos.some((x) => x.faites > 0 && exercice(x.exo).zone === 'bras'),
});
const ecart = (a: Travail, b: Travail) => Math.abs(Date.parse(a.date) - Date.parse(b.date)) / 86_400_000;
function conflit(a: Travail, b: Travail): string | null {
  const e = ecart(a, b);
  if (a.fessiers && b.fessiers && e <= 1) return `fessiers ${a.date} ${b.date}`;
  if (a.bras && b.bras && e < 2) return `bras ${a.date} ${b.date}`;
  if (e === 0 && [a.id, b.id].sort().join() === 'poussee,tirage') return `tirage et poussée ${a.date}`;
  if (e === 0 && a.id !== 'en-plus' && b.id !== 'en-plus') return `deux séances le ${a.date}`;
  return null;
}
/** Toutes les fautes entre ce qui est prévu à partir d'aujourd'hui, et avec ce qui est déjà fait. */
function fautes(app: EtatApp, d: DateISO): string[] {
  const aVenir = [
    ...planDeLaSemaine(app, d)
      .filter((p) => p.statut === 'aujourdhui' || p.statut === 'a-venir')
      .map((p) => prevu(p.seance, p.date!)),
    ...semainesAVenir(app, d).flatMap((s) => s.seances.map((x) => prevu(x.seance, x.date))),
  ];
  const res: string[] = [];
  aVenir.forEach((a, k) => {
    for (const b of [...aVenir.slice(k + 1), ...app.journal.map(fait)]) {
      const c = conflit(a, b);
      if (c) res.push(c);
    }
    if (a.date < d) res.push(`dans le passé ${a.date}`);
    const decalee = app.decisions.some((x) => x.date === a.date);
    if (!decalee && !app.joursDeSalle.includes(jourDeLaSemaine(a.date))) res.push(`pas un jour de salle ${a.date}`);
  });
  return res;
}
const dates = (app: EtatApp, d: DateISO) => semainesAVenir(app, d).map((s) => s.seances.map((x) => x.date));

/** Hasard toujours identique d'un lancement à l'autre. */
function hasard(graine: number): () => number {
  let g = graine;
  return () => (g = (g * 48271) % 2147483647) / 2147483647;
}

describe('Les 4 prochaines semaines', () => {
  it('rythme normal : les jours du programme, semaine après semaine, avec le bon numéro', () => {
    const s = semainesAVenir(nouvelleApp(D), D);
    expect(s.map((x) => [x.lundi, x.semaineProgramme])).toEqual([2, 3, 4, 5].map((w) => [jour(w), w]));
    expect(s.map((x) => x.seances.map((y) => jourDeLaSemaine(y.date)))).toEqual(Array.from({ length: SEMAINES_A_VENIR }, () => [0, 2, 4]));
  });

  it('si elle garde ce rythme, ce qui est annoncé est exactement ce qui arrive (25 semaines, 3 et 4 séances, jours variés)', () => {
    for (const formule of [3, 4] as const)
      for (const salle of [
        [0, 1, 2, 4, 5],
        [0, 2, 4],
        [0, 1, 3, 5, 6],
        [0, 2, 3, 6],
        [1, 3, 6],
      ]) {
        let app = choisirFormule({ ...nouvelleApp(D), joursDeSalle: salle }, formule, D);
        const annonces = new Map<DateISO, DateISO[]>();
        for (let d = D; d < jour(27); d = ajouterJours(d, 1)) {
          for (const s of semainesAVenir(app, d)) {
            const l = s.seances.map((x) => x.date);
            if (annonces.has(s.lundi)) expect(l, `${salle} F${formule} annonce du ${d} pour ${s.lundi}`).toEqual(annonces.get(s.lundi));
            annonces.set(s.lundi, l);
          }
          for (const p of planDeLaSemaine(app, d)) if (p.statut === 'aujourdhui') app = faireSemblant(app, p.seance, d);
        }
        for (const [lundi, l] of annonces)
          expect(
            app.journal.filter((j) => lundiDe(j.date) === lundi).map((j) => j.date),
            `${salle} F${formule} ${lundi}`,
          ).toEqual([...l].sort());
      }
  }, 120_000); // long : chaque jour de 25 semaines, 10 réglages

  it('fin du programme : rien après la semaine 25', () => {
    let app = nouvelleApp(D);
    for (let w = 1; w <= 23; w++) for (const p of planDeLaSemaine(app, jour(w))) app = faireSemblant(app, p.seance, p.date!);
    expect(semainesAVenir(app, jour(24)).map((s) => s.semaineProgramme)).toEqual([25]);
  });

  it('avant le départ : les 4 premières semaines, à partir du jour choisi', () => {
    const app = nouvelleApp('2027-01-07'); // jeudi
    const s = semainesAVenir(app, '2026-12-24');
    expect(s.map((x) => x.semaineProgramme)).toEqual([1, 2, 3, 4]);
    expect(s.flatMap((x) => x.seances.map((y) => y.date)).every((d) => d >= '2027-01-07')).toBe(true);
    expect(s[0]!.seances.length).toBeGreaterThan(0);
  });
});

describe("Pendant la semaine d'essai", () => {
  it("l'essai s'arrête au vrai départ, puis viennent les 4 premières semaines du programme, avec les réglages de l'essai", () => {
    const reel = nouvelleApp(jour(3));
    const essai = changerJoursDeSalle(commencerEssai(reel, jour(1, 2)), [1, 3, 5]);
    const s = semainesAVenirPendantLEssai(reel, essai, jour(1, 2));
    expect(s.map((x) => [x.lundi, x.semaineProgramme])).toEqual(
      [jour(2), jour(3), jour(4), jour(5), jour(6)].map((l, k) => [l, k === 0 ? 2 : k]),
    );
    for (const x of s) for (const y of x.seances) expect([1, 3, 5]).toContain(jourDeLaSemaine(y.date));
    expect(reel.joursDeSalle).toEqual([0, 1, 2, 4, 5]); // rien n'est enregistré
  });
});

describe("Les jours prévus s'adaptent", () => {
  it('jours de salle changés : toutes les semaines suivent', () => {
    const app = changerJoursDeSalle(nouvelleApp(D), [1, 3, 5]);
    for (const l of dates(app, D)) expect(l.map(jourDeLaSemaine)).toEqual([1, 3, 5]);
  });

  it('jours qui se suivent : les 3 séances ont leur place, chaque semaine', () => {
    const app = changerJoursDeSalle(nouvelleApp(D), [1, 2, 4, 5]);
    expect(semainesAVenir(app, D).map((s) => s.seances.length)).toEqual([3, 3, 3, 3]);
  });

  it('semaine sans séance : la même semaine du programme est reprise', () => {
    const app = nouvelleApp(D);
    expect(semainesAVenir(app, jour(1, 6)).map((s) => s.semaineProgramme)).toEqual([1, 2, 3, 4]);
  });

  it('3 puis 4 séances : le changement se voit dès le lundi suivant', () => {
    let app = nouvelleApp(D);
    for (let w = 1; w <= 14; w++) for (const p of planDeLaSemaine(app, jour(w))) app = faireSemblant(app, p.seance, p.date!);
    expect(semainesAVenir(app, jour(15)).map((s) => s.seances.length)).toEqual([5, 5, 5, 5]);
    expect(semainesAVenir(choisirFormule(app, 3, jour(15)), jour(15)).map((s) => s.seances.length)).toEqual([3, 3, 3, 3]);
  });

  it('une séance faite à la place d’une autre : celle-ci passe au jour de salle suivant', () => {
    let app = nouvelleApp(D);
    for (let w = 1; w <= 4; w++) for (const p of planDeLaSemaine(app, jour(w))) app = faireSemblant(app, p.seance, p.date!);
    const s = (id: string) => planDeLaSemaine(app, jour(5)).find((p) => p.seance.id === id)!.seance;
    app = faireSemblant(app, s('fessiers-a'), jour(5));
    app = faireSemblant(app, s('fessiers-b'), jour(5, 2)); // faite mercredi au lieu de vendredi
    const plan = planDeLaSemaine(app, jour(5, 2));
    expect(plan.find((p) => p.seance.id === 'haut-du-corps')).toMatchObject({ date: jour(5, 4), statut: 'a-venir' });
  });

  it('fessiers le dimanche : pas de fessiers le lundi', () => {
    let app: EtatApp = { ...nouvelleApp(D), joursDeSalle: [0, 1, 2, 4, 5, 6] };
    const b = planDeLaSemaine(app, D).find((p) => p.seance.id === 'fessiers-a')!.seance;
    app = faireSemblant(app, b, jour(1, 6));
    const lundi = planDeLaSemaine(app, jour(2));
    expect(lundi.find((p) => p.seance.id === 'fessiers-a')!.date).toBe(jour(2, 1));
    expect(lundi.every((p) => p.date !== null)).toBe(true);
    // Lancée quand même le lundi : l'app prévient, sans bloquer
    expect(avertissementDuJour(app, lundi.find((p) => p.seance.id === 'fessiers-a')!.seance, jour(2))).toContain(
      'Fessiers deux jours de suite',
    );
  });

  it('séance en plus de bras : pas de bras le lendemain', () => {
    let app = nouvelleApp(D);
    for (let w = 1; w <= 4; w++) for (const p of planDeLaSemaine(app, jour(w))) app = faireSemblant(app, p.seance, p.date!);
    app = faireSemblant(app, planDeLaSemaine(app, jour(5)).find((p) => p.seance.id === 'fessiers-a')!.seance, jour(5));
    app = faireSemblant(app, seanceEnPlus(app, jour(5, 1), 'bras'), jour(5, 1), true);
    expect(planDeLaSemaine(app, jour(5, 1)).find((p) => p.seance.id === 'haut-du-corps')!.date).not.toBe(jour(5, 2));
  });

  it('deux séances fessiers faites deux jours de suite par choix : la suite reste prévue', () => {
    let app = nouvelleApp(D);
    app = faireSemblant(app, planDeLaSemaine(app, D)[0]!.seance, D);
    const s = planDeLaSemaine(app, jour(2)).map((p) => p.seance);
    app = faireSemblant(
      app,
      s.find((x) => x.id === 'fessiers-a')!,
      jour(2),
    );
    app = faireSemblant(
      app,
      s.find((x) => x.id === 'fessiers-b')!,
      jour(2, 1),
    );
    expect(planDeLaSemaine(app, jour(2, 1)).find((p) => p.seance.id === 'haut-du-corps')!.date).not.toBeNull();
    expect(dates(app, jour(2, 1)).every((l) => l.length === 3)).toBe(true);
  });

  it('séance manquée décalée : elle garde le jour accepté, y compris les jours suivants', () => {
    let app = nouvelleApp(D);
    const m = seanceManquee(app, jour(1, 1))!;
    app = deciderSeanceManquee(app, jour(1, 1), m.seance.id, m.propose);
    for (let d = jour(1, 1); d <= m.propose!; d = ajouterJours(d, 1))
      expect(planDeLaSemaine(app, d).find((p) => p.seance.id === m.seance.id)!.date).toBe(m.propose);
  });
});

describe('Au hasard : 500 personnes qui font un peu ce qu’elles veulent', () => {
  it('aucune faute de règle, tous les jours, cette semaine et les 4 suivantes', () => {
    let jours = 0;
    for (let n = 1; n <= 500; n++) {
      const h = hasard(n * 7919);
      const salle = () => [0, 1, 2, 3, 4, 5, 6].filter(() => h() < 0.65);
      let app: EtatApp = { ...nouvelleApp(ajouterJours(D, Math.floor(h() * 7))), joursDeSalle: salle() };
      // On démarre à une semaine tirée au hasard, puis 3 semaines jour par jour
      const debut = 1 + Math.floor(h() * 24);
      app = { ...app, formules: [{ lundi: D, formule: h() < 0.5 ? 3 : 4 }] };
      let d = app.depart;
      for (let w = 1; w < debut; w++, d = ajouterJours(lundiDe(d), 7)) app = faireSemblant(app, planDeLaSemaine(app, d)[0]!.seance, d);
      for (let k = 0; k < 21; k++, d = ajouterJours(d, 1)) {
        if (semaineReelle(app, d).statut === 'fin') break;
        if (h() < 0.04) app = changerJoursDeSalle(app, salle());
        if (h() < 0.04) app = choisirFormule(app, h() < 0.5 ? 3 : 4, d);
        const m = seanceManquee(app, d);
        if (m && h() < 0.7) app = deciderSeanceManquee(app, d, m.seance.id, h() < 0.7 ? m.propose : null);
        const plan = planDeLaSemaine(app, d);
        const duJour = plan.find((p) => p.statut === 'aujourdhui');
        const x = h();
        const autre = plan.filter((p) => p.statut !== 'faite')[Math.floor(h() * plan.length)];
        if (duJour && x < 0.6) app = faireSemblant(app, duJour.seance, d);
        else if (autre && x < 0.75) app = faireSemblant(app, autre.seance, d); // une autre, n'importe quel jour
        if (h() < 0.1)
          app = faireSemblant(app, seanceEnPlus(app, d, CHOIX_EN_PLUS[Math.floor(h() * CHOIX_EN_PLUS.length)]!.choix), d, true);
        expect(fautes(app, d), `personne ${n}, ${d}, salle ${app.joursDeSalle}`).toEqual([]);
        jours++;
      }
    }
    expect(jours).toBeGreaterThan(7000);
  }, 120_000);
});

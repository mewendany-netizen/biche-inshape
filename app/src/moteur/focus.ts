/** Focus du jour : insister sur une zone sans casser les règles de repos. */
import { plafondFessiers } from './ajustements';
import { type Exercice, type Zone, PRIORITE_ZONES, exercice } from './bibliotheque';
import { brasQuiCompte } from './calendrier';
import { EXERCICES } from './exercices';
import type { EtatApp } from './etat';
import { planDeLaSemaine } from './plan';
import { type DateISO, ajouterJours } from './rythme';
import type { Bloc, IdSeance, Item, Seance } from './seances';
import { seancesDeReference, semaineDuProgramme } from './semaine';

const rang = (z: Zone) => PRIORITE_ZONES.indexOf(z);

export const items = (x: Seance) => x.blocs.flatMap((b) => b.items);

const copie = (x: Seance): Seance => ({
  ...x,
  ajustements: [...x.ajustements],
  blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i })) })),
});

function aDesExosDe(x: Seance, z: Zone): boolean {
  return items(x).some((i) => exercice(i.exo).zone === z);
}

/** Zones travaillées la veille et le lendemain (faites ou prévues), telles qu'elles comptent dans les règles de repos. */
function zonesVoisines(app: EtatApp, aujourdhui: DateISO): Set<Zone> {
  const res = new Set<Zone>();
  const ajouter = (seance: IdSeance, exo: string, emplacement: string) => {
    const z = exercice(exo).zone;
    if (z !== 'bras' || brasQuiCompte(seance, exo, emplacement)) res.add(z);
  };
  const demain = ajouterJours(aujourdhui, 1);
  for (const j of app.journal)
    if (j.date === ajouterJours(aujourdhui, -1) || j.date === demain)
      for (const x of j.exos) if (x.faites > 0) ajouter(j.seance, x.exo, x.emplacement);
  for (const p of planDeLaSemaine(app, aujourdhui))
    if (p.statut === 'a-venir' && p.date === demain)
      for (const b of p.seance.blocs) for (const i of b.items) ajouter(p.seance.id, i.exo, b.emplacement);
  return res;
}

/**
 * Zones possibles pour le focus du jour sur cette séance : les règles de repos restent respectées
 * (pas de fessiers ni de bras ajoutés si la veille ou le lendemain en a déjà).
 */
export function zonesFocusPossibles(app: EtatApp, seance: Seance, aujourdhui: DateISO): Zone[] {
  const voisines = zonesVoisines(app, aujourdhui);
  return PRIORITE_ZONES.filter((z) => {
    if ((z === 'fessiers' || z === 'bras') && !aDesExosDe(seance, z) && voisines.has(z)) return false;
    return !egalesSeances(appliquerFocus(app, seance, z, aujourdhui), seance);
  });
}

function egalesSeances(a: Seance, b: Seance): boolean {
  return JSON.stringify(a.blocs) === JSON.stringify(b.blocs);
}

/**
 * Focus du jour sur la zone `z` :
 * - la séance a déjà des exercices de cette zone : +1 série sur son premier exercice (⭐ d'abord) et 1 série de moins
 *   à la zone la moins prioritaire de la séance (durée gardée, plafonds respectés) ;
 * - sinon : 1 ou 2 exercices sont remplacés par des exercices de la zone, avec les mêmes séries : d'abord ceux qui ne
 *   sont pas incontournables, des zones les moins prioritaires (jamais les abdos ni un superset).
 * Les exercices de jambes ajoutés en fin de séance ne changent jamais.
 */
export function appliquerFocus(app: EtatApp, seance: Seance, z: Zone, aujourdhui: DateISO): Seance {
  const x = copie(seance);
  const semaine = semaineDuProgramme(app, aujourdhui);
  const fessiers = () =>
    items(x)
      .filter((i) => exercice(i.exo).zone === 'fessiers')
      .reduce((n, i) => n + i.series, 0);
  if (aDesExosDe(x, z)) {
    const cibles = items(x)
      .filter((i) => exercice(i.exo).zone === z)
      .sort((a, b) => Number(exercice(b.exo).incontournable) - Number(exercice(a.exo).incontournable));
    const cible = cibles[0];
    if (!cible) return seance;
    const blocDe = (i: Item) => x.blocs.find((b) => b.items.includes(i)) as Bloc;
    const autres = items(x).filter((i) => i !== cible && i.series >= 2 && exercice(i.exo).zone !== 'jambes');
    const ordre = (i: Item) => [blocDe(i).type === 'exo' ? 0 : 1, -rang(exercice(i.exo).zone), exercice(i.exo).incontournable ? 1 : 0];
    const retirable = autres
      .filter((i) => exercice(i.exo).zone !== z || !exercice(i.exo).incontournable)
      .sort((a, b) => {
        const oa = ordre(a);
        const ob = ordre(b);
        for (let k = 0; k < oa.length; k++) if ((oa[k] as number) !== (ob[k] as number)) return (oa[k] as number) - (ob[k] as number);
        return 0;
      })[0];
    if (!retirable) return seance;
    cible.series += 1;
    retirable.series -= 1;
    if (z !== 'fessiers' && fessiers() > plafondFessiers(semaine)) return seance;
    x.ajustements.push(`Focus du jour : +1 série de ${exercice(cible.exo).nom}, 1 série de moins de ${exercice(retirable.exo).nom}.`);
    return x;
  }
  // Exercices de la zone : ceux de la semaine d'abord (⭐ en premier), puis ceux du plan de la bibliothèque.
  const presents = new Set(items(x).map((i) => i.exo));
  const semaineZ = seancesDeReference(app, aujourdhui)
    .flatMap(items)
    .map((i) => exercice(i.exo))
    .filter((e) => e.zone === z);
  const candidats: Exercice[] = [];
  for (const e of [
    ...semaineZ.filter((e) => e.incontournable),
    ...semaineZ,
    ...EXERCICES.filter((e) => e.zone === z && e.statut === 'plan'),
  ]) {
    if (!presents.has(e.id) && !app.indisponibles.includes(e.id) && !candidats.includes(e)) candidats.push(e);
  }
  // Exercices remplacés : jamais les abdos ni un superset ; d'abord les non incontournables, des zones les moins
  // prioritaires ; un 2e seulement s'il n'est pas incontournable.
  const blocsSimples = x.blocs
    .filter((b) => b.type === 'exo' && b.role !== 'abdos' && ![z, 'jambes'].includes(exercice((b.items[0] as Item).exo).zone))
    .sort((a, b) => {
      const ea = exercice((a.items[0] as Item).exo);
      const eb = exercice((b.items[0] as Item).exo);
      return Number(ea.incontournable) - Number(eb.incontournable) || rang(eb.zone) - rang(ea.zone);
    });
  const aRemplacer = blocsSimples.filter((b, k) => k === 0 || !exercice((b.items[0] as Item).exo).incontournable).slice(0, 2);
  const n = Math.min(aRemplacer.length, candidats.length, 2);
  if (n === 0) return seance;
  for (let k = 0; k < n; k++) {
    const b = aRemplacer[k] as Bloc;
    const avant = b.items[0] as Item;
    const e = candidats[k] as Exercice;
    b.items = [{ ...avant, exo: e.id, illustration: e.illustration, leste: false, dropset: false, tempoLent: false, approche: [] }];
    b.emplacement = `focus-${k}`;
    x.ajustements.push(`Focus du jour : ${e.nom} remplace ${exercice(avant.exo).nom}.`);
  }
  if (fessiers() > plafondFessiers(semaine)) return seance;
  return x;
}

export interface Focus {
  date: DateISO;
  seance: IdSeance;
  zone: Zone;
}

/** La séance telle qu'elle sera faite aujourd'hui : avec le focus choisi, s'il la concerne. */
export function seanceDuJour(app: EtatApp, seance: Seance, focus: Focus | null, aujourdhui: DateISO): Seance {
  return focus && focus.date === aujourdhui && focus.seance === seance.id ? appliquerFocus(app, seance, focus.zone, aujourdhui) : seance;
}

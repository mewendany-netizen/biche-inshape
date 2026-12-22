/**
 * Les actions d'Yléna et ce que l'app lui propose, au-dessus du moteur (`app.ts`) :
 * séance en plus, focus du jour, « Remplacer », matériel absent, réglages, séances manquées, biche, notes.
 * Cahier des charges : onglet principal (Déroulé, Adaptations, Calendrier, Notes, Écrans) ; onglet Zone fessiers
 * (Focus du jour) ; onglet Semaine type (Règles du calendrier).
 */
import {
  type EntreeJournal,
  type EtatApp,
  type SeancePreparee,
  changerMateriel,
  contexteDeLaSemaine,
  preparerItem,
  semaineReelle,
  seancesDeLaSemaine,
} from './app';
import { type Exercice, type Zone, EXERCICES, PRIORITE_ZONES, exercice, regle } from './bibliotheque';
import { JOURS, avertissement, placerSemaine, respecteLesRegles, versAPlacer, type SeanceAPlacer } from './calendrier';
import type { Charge } from './charges';
import { type Materiel, disqueSuivant } from './materiel';
import { type Bloc, type IdSeance, type Item, type Seance, contexte, plafondFessiers, remplacant, semaineType } from './programme';
import { corrigerCharge, pasPlusFin, nouvelEtat } from './progression';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe, numeroCitation, palierBiche } from './rythme';

const rang = (z: Zone) => PRIORITE_ZONES.indexOf(z);
const items = (x: Seance) => x.blocs.flatMap((b) => b.items);
const copie = (x: Seance): Seance => ({ ...x, ajustements: [...x.ajustements], blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i })) })) });

function semaineDuProgramme(app: EtatApp, aujourdhui: DateISO): number {
  return semaineReelle(app, aujourdhui).semaineProgramme;
}

/** Les séances de référence de la semaine (celles de la semaine 25 une fois le programme fini). */
function seancesDeReference(app: EtatApp, aujourdhui: DateISO): Seance[] {
  const l = seancesDeLaSemaine(app, aujourdhui);
  return l.length > 0 ? l : semaineType(contexte(25, { formule: contexteDeLaSemaine(app, aujourdhui).formule, indisponibles: app.indisponibles }));
}

// ---------------------------------------------------------------------------------------------------------
// Séance en plus (onglet principal, « Séance en plus »)

export type ChoixEnPlus = Zone | 'haut-du-corps';

export const CHOIX_EN_PLUS: readonly { choix: ChoixEnPlus; nom: string }[] = [
  { choix: 'fessiers', nom: 'Fessiers' },
  { choix: 'haut-du-corps', nom: 'Haut du corps' },
  { choix: 'bras', nom: 'Bras' },
  { choix: 'dos', nom: 'Dos' },
  { choix: 'epaules', nom: 'Épaules' },
  { choix: 'abdos', nom: 'Abdos' },
  { choix: 'pecs', nom: 'Pecs' },
];

/** Séries au plus dans une séance en plus : le plafond fessiers, ou la taille de la séance Haut du corps (26). */
const PLAFOND_EN_PLUS = 26;

/**
 * Séance en plus : les exercices de la partie du corps choisie, pris dans les séances de la semaine, avec leurs
 * séries et leurs charges (une seule progression par exercice). Elle compte dans le récap et comme séance de la semaine.
 */
export function seanceEnPlus(app: EtatApp, aujourdhui: DateISO, choix: ChoixEnPlus): Seance {
  const zones: Zone[] = choix === 'haut-du-corps' ? ['dos', 'pecs', 'epaules', 'bras', 'abdos'] : [choix];
  const semaine = semaineDuProgramme(app, aujourdhui);
  const plafond = choix === 'fessiers' ? plafondFessiers(semaine) : PLAFOND_EN_PLUS;
  const vus = new Set<string>();
  const blocs: Bloc[] = [];
  let total = 0;
  for (const x of seancesDeReference(app, aujourdhui)) {
    for (const b of x.blocs) {
      if (!b.items.every((i) => zones.includes(exercice(i.exo).zone))) continue;
      if (b.items.some((i) => vus.has(i.exo))) continue;
      const n = b.items.reduce((k, i) => k + i.series, 0);
      if (total + n > plafond) continue;
      b.items.forEach((i) => vus.add(i.exo));
      blocs.push({ ...b, emplacement: `ep-${b.emplacement}`, items: b.items.map((i) => ({ ...i, dropset: false })) });
      total += n;
    }
  }
  // Ordre de la zone : les gros exercices d'abord (ordre des séances), les abdos à la fin.
  blocs.sort((a, b) => Number(a.role === 'abdos') - Number(b.role === 'abdos'));
  const nom = CHOIX_EN_PLUS.find((c) => c.choix === choix)?.nom ?? '';
  const ctx = contexteDeLaSemaine(app, aujourdhui);
  return {
    id: 'en-plus',
    nom: `Séance en plus · ${nom}`,
    jour: JOURS[jourDeLaSemaine(aujourdhui)] as Seance['jour'],
    facultative: true,
    echauffement: choix === 'fessiers' ? 'fessiers' : 'haut',
    reserve: semaine <= 2 ? '3' : semaine <= 8 ? '2' : '1 à 2',
    allegee: ctx.allegee,
    essaiTractionSansAide: false,
    blocs,
    ajustements: [],
  };
}

// ---------------------------------------------------------------------------------------------------------
// Focus du jour (onglet principal, Adaptations ; onglet Zone fessiers, Adaptations)

function aDesExosDe(x: Seance, z: Zone): boolean {
  return items(x).some((i) => exercice(i.exo).zone === z);
}

/** Séances faites ou prévues la veille ou le lendemain (pour les règles de repos). */
function voisines(app: EtatApp, aujourdhui: DateISO): { date: DateISO; zones: Set<Zone> }[] {
  const res: { date: DateISO; zones: Set<Zone> }[] = [];
  const proches = [ajouterJours(aujourdhui, -1), ajouterJours(aujourdhui, 1)];
  for (const j of app.journal) {
    if (proches.includes(j.date)) res.push({ date: j.date, zones: new Set(j.exos.filter((x) => x.faites > 0).map((x) => exercice(x.exo).zone)) });
  }
  for (const p of planDeLaSemaine(app, aujourdhui)) {
    if (p.statut !== 'a-venir' || p.date === null) continue;
    if (p.date === ajouterJours(aujourdhui, 1)) res.push({ date: p.date, zones: new Set(items(p.seance).map((i) => exercice(i.exo).zone)) });
  }
  return res;
}

/**
 * Zones possibles pour le focus du jour sur cette séance : les règles de repos restent respectées
 * (pas de fessiers ni de bras ajoutés si la veille ou le lendemain en a déjà).
 */
export function zonesFocusPossibles(app: EtatApp, seance: Seance, aujourdhui: DateISO): Zone[] {
  const v = voisines(app, aujourdhui);
  return PRIORITE_ZONES.filter((z) => {
    if ((z === 'fessiers' || z === 'bras') && !aDesExosDe(seance, z) && v.some((x) => x.zones.has(z))) return false;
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
 */
export function appliquerFocus(app: EtatApp, seance: Seance, z: Zone, aujourdhui: DateISO): Seance {
  const x = copie(seance);
  const semaine = semaineDuProgramme(app, aujourdhui);
  const fessiers = () => items(x).filter((i) => exercice(i.exo).zone === 'fessiers').reduce((n, i) => n + i.series, 0);
  if (aDesExosDe(x, z)) {
    const cibles = items(x).filter((i) => exercice(i.exo).zone === z).sort((a, b) => Number(exercice(b.exo).incontournable) - Number(exercice(a.exo).incontournable));
    const cible = cibles[0];
    if (!cible) return seance;
    const blocDe = (i: Item) => x.blocs.find((b) => b.items.includes(i)) as Bloc;
    const autres = items(x).filter((i) => i !== cible && i.series >= 2);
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
  const semaineZ = seancesDeReference(app, aujourdhui).flatMap(items).map((i) => exercice(i.exo)).filter((e) => e.zone === z);
  const candidats: Exercice[] = [];
  for (const e of [...semaineZ.filter((e) => e.incontournable), ...semaineZ, ...EXERCICES.filter((e) => e.zone === z && e.statut === 'plan')]) {
    if (!presents.has(e.id) && !app.indisponibles.includes(e.id) && !candidats.includes(e)) candidats.push(e);
  }
  // Exercices remplacés : jamais les abdos ni un superset ; d'abord les non incontournables, des zones les moins
  // prioritaires ; un 2e seulement s'il n'est pas incontournable.
  const blocsSimples = x.blocs
    .filter((b) => b.type === 'exo' && b.role !== 'abdos' && exercice((b.items[0] as Item).exo).zone !== z)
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

// ---------------------------------------------------------------------------------------------------------
// « Remplacer » pendant la séance, matériel absent

export type MotifRemplacement = 'prise' | 'douleur' | 'absent';

/** « Pas disponible dans ma salle » apparaît dans « Remplacer » les 3 premières fois pour chaque exercice. */
export function proposerPasDisponible(app: EtatApp, exo: string): boolean {
  return (app.remplacerOuvert[exo] ?? 0) < 3;
}

export function ouvrirRemplacer(app: EtatApp, exo: string): EtatApp {
  return { ...app, remplacerOuvert: { ...app.remplacerOuvert, [exo]: (app.remplacerOuvert[exo] ?? 0) + 1 } };
}

function remplacantPourDouleur(exo: string, presents: Set<string>, indispo: Set<string>): string | null {
  const e = exercice(exo);
  const poulie = (id: string) => {
    const eq = exercice(id).equipement;
    return eq.type === 'machine' && eq.machine === 'poulie';
  };
  const candidats = [...e.remplacants, ...EXERCICES.filter((x) => x.zone === e.zone && x.muscles.some((m) => e.muscles.includes(m))).map((x) => x.id)];
  return candidats.find((id) => id !== exo && poulie(id) && !presents.has(id) && !indispo.has(id)) ?? null;
}

/**
 * Remplace un exercice pas encore commencé : même emplacement, mêmes séries, sa propre charge.
 * Douleur au coude (bras) : remplaçant à la poulie. « Pas disponible dans ma salle » : l'exercice passe en
 * « Indisponible » et n'est plus jamais proposé (réversible).
 */
export function remplacer(app: EtatApp, p: SeancePreparee, index: number, motif: MotifRemplacement, aujourdhui: DateISO): { app: EtatApp; preparee: SeancePreparee } | null {
  const x = p.exos[index];
  if (!x || x.deroulement.reponses.length > 0) return null;
  const presents = new Set(p.exos.map((e) => e.item.exo));
  const indispo = new Set(app.indisponibles);
  const r =
    motif === 'douleur' && exercice(x.item.exo).zone === 'bras'
      ? remplacantPourDouleur(x.item.exo, presents, indispo) ?? remplacant(x.item.exo, p.semaine, presents, indispo)
      : remplacant(x.item.exo, p.semaine, presents, indispo);
  if (r === null) return null;
  const nouvelApp = motif === 'absent' ? { ...app, indisponibles: [...app.indisponibles, x.item.exo] } : app;
  const item: Item = { ...x.item, exo: r, illustration: r, leste: false, dropset: false, tempoLent: false };
  const bloc: Bloc = { emplacement: x.emplacement, type: x.paire === null ? 'exo' : 'superset', role: 'principal', items: [item] };
  const nouveau = preparerItem(nouvelApp, item, bloc, x.paire, p.seance.allegee, p.semaine, aujourdhui);
  const exos = p.exos.map((e, k) => (k === index ? nouveau : e));
  const raison = motif === 'absent' ? 'pas disponible dans ta salle' : motif === 'douleur' ? 'douleur' : 'machine prise';
  const seance = { ...p.seance, ajustements: [...p.seance.ajustements, `${exercice(r).nom} remplace ${exercice(x.item.exo).nom} (${raison}).`] };
  return { app: nouvelApp, preparee: { ...p, seance, exos } };
}

/** Liste « Indisponibles » : « Elle existe finalement ». */
export function elleExisteFinalement(app: EtatApp, exo: string): EtatApp {
  return { ...app, indisponibles: app.indisponibles.filter((x) => x !== exo) };
}

/** Lien discret « Pas disponible dans ma salle » de la fiche exo. */
export function pasDisponible(app: EtatApp, exo: string): EtatApp {
  return app.indisponibles.includes(exo) ? app : { ...app, indisponibles: [...app.indisponibles, exo] };
}

// ---------------------------------------------------------------------------------------------------------
// Réglages et réponses

/** Charge actuelle modifiable dans la fiche de l'exercice. */
export function corrigerChargeExo(app: EtatApp, exo: string, c: Charge, aujourdhui: DateISO): EtatApp {
  const semaine = semaineDuProgramme(app, aujourdhui);
  const r = regle(exo, semaine);
  const e = app.etats[exo] ?? nouvelEtat(r, app.materiel);
  return { ...app, etats: { ...app.etats, [exo]: corrigerCharge(r, e, app.materiel, c) } };
}

/** « Je n'ai pas ce disque » : « Mon plus petit disque » passe à la taille suivante, la séance continue. */
export function jeNaiPasCeDisque(app: EtatApp, aujourdhui: DateISO): EtatApp {
  return changerMateriel(app, { ...app.materiel, plusPetitDisque: disqueSuivant(app.materiel.plusPetitDisque) }, semaineDuProgramme(app, aujourdhui));
}

/** Changement de « Mes haltères », « Mon plus petit disque » ou « Mon matériel » depuis les Réglages ou la fiche. */
export function changerReglagesMateriel(app: EtatApp, m: Materiel, aujourdhui: DateISO): EtatApp {
  return changerMateriel(app, m, semaineDuProgramme(app, aujourdhui));
}

/** Tractions : « Je n'ai pas plus fin » (modifiable dans la fiche de l'exo). */
export function jeNaiPasPlusFin(app: EtatApp, actif: boolean, aujourdhui: DateISO): EtatApp {
  const r = regle('tractions-elastique', semaineDuProgramme(app, aujourdhui));
  const e = app.etats['tractions-elastique'] ?? nouvelEtat(r, app.materiel);
  return { ...app, etats: { ...app.etats, 'tractions-elastique': pasPlusFin(r, e, actif) } };
}

/** Le questionnaire de la semaine 13 s'affiche à l'accueil tant qu'il n'a pas de réponse. */
export function bilanAProposer(app: EtatApp, aujourdhui: DateISO): boolean {
  return semaineDuProgramme(app, aujourdhui) === 13 && app.zonesBilan.length === 0;
}

export function repondreBilan(app: EtatApp, zones: Zone[]): EtatApp {
  return { ...app, zonesBilan: [...new Set(zones)].slice(0, 2) };
}

/** Semaine légère acceptée : la semaine suivante est allégée. */
export function accepterSemaineLegere(app: EtatApp, aujourdhui: DateISO): EtatApp {
  const lundi = ajouterJours(lundiDe(aujourdhui), 7);
  return app.semainesLegeres.includes(lundi) ? app : { ...app, semainesLegeres: [...app.semainesLegeres, lundi] };
}

/** Critère du roll-out : aucune gêne au bas-ventre pendant la planche. */
export function repondreGeneBasVentre(app: EtatApp, gene: boolean): EtatApp {
  return { ...app, plancheSansGene: !gene };
}

export function changerJoursDeSalle(app: EtatApp, jours: number[]): EtatApp {
  return { ...app, joursDeSalle: [...new Set(jours.filter((j) => j >= 0 && j <= 6))].sort((a, b) => a - b) };
}

export function changerDateDeDepart(app: EtatApp, depart: DateISO): EtatApp {
  return { ...app, depart };
}

// ---------------------------------------------------------------------------------------------------------
// La semaine : jours proposés, séances faites, manquées, décalées

export type StatutPlan = 'faite' | 'aujourdhui' | 'a-venir' | 'manquee' | 'sautee' | 'a-placer';

export interface SeancePlanifiee {
  seance: Seance;
  date: DateISO | null;
  statut: StatutPlan;
  entree: EntreeJournal | null;
}

function faitesDeLaSemaine(app: EtatApp, lundi: DateISO): EntreeJournal[] {
  const fin = ajouterJours(lundi, 6);
  return app.journal.filter((j) => j.date >= lundi && j.date <= fin && !j.enPlus);
}

/** Les séances de la semaine avec leur jour : fait, prévu (jours du lundi), décalé ou sauté. */
export function planDeLaSemaine(app: EtatApp, aujourdhui: DateISO): SeancePlanifiee[] {
  const lundi = lundiDe(aujourdhui);
  const seances = seancesDeLaSemaine(app, aujourdhui);
  // La première semaine peut commencer un autre jour que lundi : rien n'est prévu (ni manqué) avant.
  const premierJour = app.premierJour ?? app.depart;
  const prevus = placerSemaine(versAPlacer(seances), app.joursDeSalle, lundi, [], premierJour > lundi ? premierJour : lundi);
  const faites = faitesDeLaSemaine(app, lundi);
  return seances.map((s) => {
    const entree = faites.find((j) => j.seance === s.id) ?? null;
    if (entree) return { seance: s, date: entree.date, statut: 'faite' as const, entree };
    const d = app.decisions.find((x) => x.lundi === lundi && x.seance === s.id);
    if (d && d.date === null) return { seance: s, date: null, statut: 'sautee' as const, entree: null };
    const date = d?.date ?? prevus.get(s.id) ?? null;
    if (date === null) return { seance: s, date: null, statut: 'a-placer' as const, entree: null };
    const statut: StatutPlan = date < aujourdhui ? 'manquee' : date === aujourdhui ? 'aujourdhui' : 'a-venir';
    return { seance: s, date, statut, entree: null };
  });
}

/**
 * Séance manquée : « La décaler à … ? ». Le jour proposé est le prochain jour de salle libre de la même semaine qui
 * respecte les règles du calendrier ; `null` si aucun : la séance est sautée.
 */
export function seanceManquee(app: EtatApp, aujourdhui: DateISO): { seance: Seance; propose: DateISO | null } | null {
  const plan = planDeLaSemaine(app, aujourdhui);
  const m = plan.find((p) => p.statut === 'manquee' && !p.seance.facultative);
  if (!m) return null;
  const aPlacer = versAPlacer(plan.map((p) => p.seance));
  const fixes: { s: SeanceAPlacer; jour: number }[] = [];
  const occupes = new Set<number>();
  plan.forEach((p, k) => {
    if (p === m || p.date === null || p.statut === 'sautee' || p.statut === 'manquee') return;
    fixes.push({ s: aPlacer[k] as SeanceAPlacer, jour: jourDeLaSemaine(p.date) });
    occupes.add(jourDeLaSemaine(p.date));
  });
  const moi = aPlacer[plan.indexOf(m)] as SeanceAPlacer;
  for (let j = jourDeLaSemaine(aujourdhui); j <= 6; j++) {
    if (!app.joursDeSalle.includes(j) || occupes.has(j)) continue;
    if (respecteLesRegles([...fixes, { s: moi, jour: j }])) return { seance: m.seance, propose: ajouterJours(lundiDe(aujourdhui), j) };
  }
  return { seance: m.seance, propose: null };
}

/** Réponse à « Séance manquée » : Oui (décalée au jour proposé) ou Non (sautée, le programme continue). */
export function deciderSeanceManquee(app: EtatApp, aujourdhui: DateISO, seance: IdSeance, date: DateISO | null): EtatApp {
  const lundi = lundiDe(aujourdhui);
  return { ...app, decisions: [...app.decisions.filter((d) => !(d.lundi === lundi && d.seance === seance)), { lundi, seance, date }] };
}

/** Séance lancée un jour déconseillé : une ligne discrète, la séance démarre quand même. */
export function avertissementDuJour(app: EtatApp, seance: Seance, aujourdhui: DateISO): string | null {
  const plan = planDeLaSemaine(app, aujourdhui).filter((p) => p.seance.id !== seance.id && p.date !== null && p.statut !== 'sautee');
  const tous = versAPlacer([seance, ...plan.map((p) => p.seance)]);
  const autres = plan.map((p, k) => ({ s: tous[k + 1] as SeanceAPlacer, jour: jourDeLaSemaine(p.date as DateISO) }));
  return avertissement(tous[0] as SeanceAPlacer, jourDeLaSemaine(aujourdhui), autres);
}

// ---------------------------------------------------------------------------------------------------------
// Accueil : biche, citation, fin du programme

export function biche(app: EtatApp, aujourdhui: DateISO): { palier: number; eveillee: boolean } {
  const dates = app.journal.map((j) => j.date);
  const plan = planDeLaSemaine(app, aujourdhui);
  const eveillee = dates.includes(aujourdhui) || plan.some((p) => p.date === aujourdhui && p.statut !== 'sautee');
  return { palier: palierBiche(app.depart, dates, aujourdhui), eveillee };
}

export function citationDuJour(app: EtatApp, aujourdhui: DateISO): number {
  return numeroCitation(semaineDuProgramme(app, aujourdhui), aujourdhui);
}

export function programmeFini(app: EtatApp, aujourdhui: DateISO): boolean {
  return semaineReelle(app, aujourdhui).statut === 'fin';
}

// ---------------------------------------------------------------------------------------------------------
// Notes

export function ajouterPoids(app: EtatApp, date: DateISO, g: number): EtatApp {
  if (!Number.isInteger(g) || g <= 0) return app;
  const poids = [...app.poids.filter((p) => p.date !== date), { date, g }].sort((a, b) => (a.date < b.date ? -1 : 1));
  return { ...app, poids };
}

export function ajouterNote(app: EtatApp, date: DateISO, texte: string): EtatApp {
  const t = texte.trim();
  if (t === '') return app;
  const id = app.notes.reduce((m, n) => Math.max(m, n.id), 0) + 1;
  return { ...app, notes: [{ id, date, texte: t }, ...app.notes] };
}

export function modifierNote(app: EtatApp, id: number, texte: string): EtatApp {
  const t = texte.trim();
  return { ...app, notes: t === '' ? app.notes.filter((n) => n.id !== id) : app.notes.map((n) => (n.id === id ? { ...n, texte: t } : n)) };
}


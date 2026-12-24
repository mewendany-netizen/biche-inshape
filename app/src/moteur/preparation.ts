/** Préparer une séance (charges, séries) et l'enregistrer quand elle est finie. */
import { exercice, regle, reposDe } from './bibliotheque';
import { type Charge, chargeApproche, dropset, mesure, suivante } from './charges';
import { type EntreeJournal, type EtatApp, type ExoJournal, etatDe } from './etat';
import { type Avis, type Deroulement, type EtatExo, type Ressenti, cloturer, demarrer, estTermine } from './progression';
import { type DateISO, ajouterJours } from './rythme';
import type { Bloc, Item, Seance } from './seances';

export interface ExoPrepare {
  item: Item;
  emplacement: string;
  /** Superset : les 2 exercices d'une paire ont le même numéro de paire. */
  paire: number | null;
  deroulement: Deroulement;
  /** Séries d'approche (6 répétitions chacune), avant les séries prévues. Vide en séance test. */
  approche: Charge[];
  /** Charge du dropset sur la dernière série (`null` : pas de dropset, ou sauté faute de charge plus légère). */
  dropset: Charge | null;
  /** Repos après la série (ou après la paire en superset), en secondes. */
  repos: number;
  sansAugmentation: boolean;
}

export interface SeancePreparee {
  seance: Seance;
  semaine: number;
  exos: ExoPrepare[];
}

/** État de l'exercice pour cet emplacement : une version lestée n'est jamais au poids du corps. */
function etatPourItem(app: EtatApp, item: Item, semaine: number): EtatExo {
  const e = etatDe(app, item.exo, semaine);
  if (item.leste && e.charge.type === 'corps' && e.charge.lest === null && e.phase.nom !== 'calibrage') {
    const r = regle(item.exo, semaine);
    const lest = suivante(e.charge, r.equipement, app.materiel);
    if (lest) return { ...e, charge: lest, cible: r.bas };
  }
  return e;
}

/** Dernière séance faite de l'exercice, ou `null`. */
function derniereFois(app: EtatApp, exo: string): DateISO | null {
  let d: DateISO | null = null;
  for (const j of app.journal) if (j.exos.some((x) => x.exo === exo && x.faites > 0) && (d === null || j.date > d)) d = j.date;
  return d;
}

/**
 * Jours sans l'exercice à partir desquels la séance de retour se fait sans augmentation : 3 semaines. Les exercices de jambes
 * reviennent toutes les 3 semaines, c'est leur rythme normal : 4 semaines pour eux, sinon leur charge ne monterait jamais.
 */
function joursDAbsence(exo: string): number {
  return exercice(exo).zone === 'jambes' ? 28 : 21;
}

/** Prépare un exercice de la séance (charges, approche, dropset, repos). */
export function preparerItem(
  app: EtatApp,
  item: Item,
  bloc: Bloc,
  paire: number | null,
  allegee: boolean,
  semaine: number,
  aujourdhui: DateISO,
): ExoPrepare {
  const r = regle(item.exo, semaine);
  const e = etatPourItem(app, item, semaine);
  const d = demarrer(r, e, app.materiel, { series: item.series, allegee });
  const travail = d.series[0]?.charge ?? e.charge;
  const approche = d.calibrage
    ? []
    : item.approche
        .map((p) => chargeApproche(travail, p, r.equipement, app.materiel))
        .filter((c, i, l) => i === 0 || mesure(c, app.materiel) > mesure(l[i - 1] as Charge, app.materiel));
  const derniere = d.series[d.series.length - 1]?.charge ?? e.charge;
  const der = derniereFois(app, item.exo);
  return {
    item,
    emplacement: bloc.emplacement,
    paire,
    deroulement: d,
    approche,
    dropset: item.dropset && !d.calibrage ? dropset(derniere, r.equipement, app.materiel) : null,
    repos: bloc.type === 'superset' ? reposDe(...bloc.items.map((i) => i.exo)) : reposDe(item.exo),
    sansAugmentation: der !== null && der <= ajouterJours(aujourdhui, -joursDAbsence(item.exo)),
  };
}

export function preparer(app: EtatApp, seance: Seance, semaine: number, aujourdhui: DateISO): SeancePreparee {
  const exos: ExoPrepare[] = [];
  let paires = 0;
  for (const b of seance.blocs) {
    const paire = b.type === 'superset' ? ++paires : null;
    for (const item of b.items) exos.push(preparerItem(app, item, b, paire, seance.allegee, semaine, aujourdhui));
  }
  return { seance, semaine, exos };
}

export interface FinDeSeance {
  /** Déroulés après « Série terminée » (dans l'ordre de `preparee.exos`). */
  deroulements: Deroulement[];
  ressenti: Ressenti | null;
  /** Avis par exercice (même ordre), `null` si passé. */
  avis: Avis[];
  enPlus?: boolean;
  dureeMin?: number | null;
}

/** Enregistre la séance : journal (figé) et progression de chaque exercice. */
export function terminer(app: EtatApp, p: SeancePreparee, fin: FinDeSeance, aujourdhui: DateISO): EtatApp {
  const cycle: 1 | 2 = p.semaine <= 13 ? 1 : 2;
  const etats = { ...app.etats };
  const exos: ExoJournal[] = [];
  p.exos.forEach((x, k) => {
    const d = fin.deroulements[k] ?? x.deroulement;
    const avis = fin.avis[k] ?? null;
    const r = regle(x.item.exo, p.semaine);
    const avant = etatPourItem({ ...app, etats }, x.item, p.semaine);
    const faitesTotal = d.reponses.length;
    const echauffement = d.calibrage && d.series[0]?.echauffement ? 1 : 0;
    exos.push({
      exo: x.item.exo,
      emplacement: x.emplacement,
      prevues: x.item.series,
      faites: Math.max(0, faitesTotal - echauffement),
      series: d.series.slice(echauffement, faitesTotal).map((s) => ({ charge: s.charge, cible: s.cible })),
      avis,
    });
    if (faitesTotal === 0) return; // exercice passé : il garde sa charge et reprendra là où il en était
    if (estTermine(d)) {
      const apres = cloturer(r, avant, app.materiel, d, {
        ressenti: fin.ressenti,
        avis,
        semaine: p.semaine,
        cycle,
        sansAugmentation: x.sansAugmentation,
      });
      // Rien n'a changé (séance allégée, retour sans augmentation) : l'état enregistré reste tel quel.
      if (apres !== avant) etats[x.item.exo] = apres;
    }
  });
  const entree: EntreeJournal = {
    date: aujourdhui,
    semaine: p.semaine,
    seance: p.seance.id,
    enPlus: fin.enPlus ?? false,
    allegee: p.seance.allegee,
    ressenti: fin.ressenti,
    exos,
    dureeMin: fin.dureeMin ?? null,
  };
  return { ...app, etats, journal: [...app.journal, entree] };
}

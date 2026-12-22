/** Ce que les réglages et la fiche d'un exercice changent : charge, matériel, jours, date de départ. */
import { regle } from './bibliotheque';
import type { Charge } from './charges';
import { type EtatApp, etatDe } from './etat';
import { type Materiel, disqueSuivant } from './materiel';
import { type EtatExo, appliquerMateriel, corrigerCharge, pasPlusFin } from './progression';
import type { DateISO } from './rythme';
import { semaineDuProgramme } from './semaine';

/** Changement de « Mes haltères », « Mon plus petit disque » ou « Mon matériel » : toutes les charges suivent. */
export function changerMateriel(app: EtatApp, m: Materiel, semaine: number): EtatApp {
  const etats: Record<string, EtatExo> = {};
  for (const [id, e] of Object.entries(app.etats)) etats[id] = appliquerMateriel(regle(id, semaine), e, m);
  return { ...app, materiel: m, etats };
}

/** Charge actuelle modifiable dans la fiche de l'exercice. */
export function corrigerChargeExo(app: EtatApp, exo: string, c: Charge, aujourdhui: DateISO): EtatApp {
  const semaine = semaineDuProgramme(app, aujourdhui);
  const r = regle(exo, semaine);
  const e = etatDe(app, exo, semaine);
  return { ...app, etats: { ...app.etats, [exo]: corrigerCharge(r, e, app.materiel, c) } };
}

/** « Je n'ai pas ce disque » : « Mon plus petit disque » passe à la taille suivante, la séance continue. */
export function jeNaiPasCeDisque(app: EtatApp, aujourdhui: DateISO): EtatApp {
  return changerMateriel(
    app,
    { ...app.materiel, plusPetitDisque: disqueSuivant(app.materiel.plusPetitDisque) },
    semaineDuProgramme(app, aujourdhui),
  );
}

/** Changement de « Mes haltères », « Mon plus petit disque » ou « Mon matériel » depuis les Réglages ou la fiche. */
export function changerReglagesMateriel(app: EtatApp, m: Materiel, aujourdhui: DateISO): EtatApp {
  return changerMateriel(app, m, semaineDuProgramme(app, aujourdhui));
}

/** Tractions : « Je n'ai pas plus fin » (modifiable dans la fiche de l'exo). */
export function jeNaiPasPlusFin(app: EtatApp, actif: boolean, aujourdhui: DateISO): EtatApp {
  const semaine = semaineDuProgramme(app, aujourdhui);
  const r = regle('tractions-elastique', semaine);
  const e = etatDe(app, 'tractions-elastique', semaine);
  return { ...app, etats: { ...app.etats, 'tractions-elastique': pasPlusFin(r, e, actif) } };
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

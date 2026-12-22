/** « Remplacer » un exercice : quelles raisons, quel remplaçant, quels exercices sont indisponibles. */
import { remplacant } from './ajustements';
import { exercice } from './bibliotheque';
import { EXERCICES } from './exercices';
import type { EtatApp } from './etat';
import { type SeancePreparee, preparerItem } from './preparation';
import type { DateISO } from './rythme';
import type { Bloc, Item } from './seances';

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
  const candidats = [
    ...e.remplacants,
    ...EXERCICES.filter((x) => x.zone === e.zone && x.muscles.some((m) => e.muscles.includes(m))).map((x) => x.id),
  ];
  return candidats.find((id) => id !== exo && poulie(id) && !presents.has(id) && !indispo.has(id)) ?? null;
}

/**
 * Remplace un exercice pas encore commencé : même emplacement, mêmes séries, sa propre charge.
 * Douleur au coude (bras) : remplaçant à la poulie. « Pas disponible dans ma salle » : l'exercice passe en
 * « Indisponible » et n'est plus jamais proposé (réversible).
 */
export function remplacer(
  app: EtatApp,
  p: SeancePreparee,
  index: number,
  motif: MotifRemplacement,
  aujourdhui: DateISO,
): { app: EtatApp; preparee: SeancePreparee } | null {
  const x = p.exos[index];
  if (!x || x.deroulement.reponses.length > 0) return null;
  const presents = new Set(p.exos.map((e) => e.item.exo));
  const indispo = new Set(app.indisponibles);
  const r =
    motif === 'douleur' && exercice(x.item.exo).zone === 'bras'
      ? (remplacantPourDouleur(x.item.exo, presents, indispo) ?? remplacant(x.item.exo, p.semaine, presents, indispo))
      : remplacant(x.item.exo, p.semaine, presents, indispo);
  if (r === null) return null;
  const nouvelApp = motif === 'absent' ? { ...app, indisponibles: [...app.indisponibles, x.item.exo] } : app;
  const item: Item = { ...x.item, exo: r, illustration: r, leste: false, dropset: false, tempoLent: false };
  const bloc: Bloc = { emplacement: x.emplacement, type: x.paire === null ? 'exo' : 'superset', role: 'principal', items: [item] };
  const nouveau = preparerItem(nouvelApp, item, bloc, x.paire, p.seance.allegee, p.semaine, aujourdhui);
  const exos = p.exos.map((e, k) => (k === index ? nouveau : e));
  const raison = motif === 'absent' ? 'pas disponible dans ta salle' : motif === 'douleur' ? 'douleur' : 'machine prise';
  const seance = {
    ...p.seance,
    ajustements: [...p.seance.ajustements, `${exercice(r).nom} remplace ${exercice(x.item.exo).nom} (${raison}).`],
  };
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

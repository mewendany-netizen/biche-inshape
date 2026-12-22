/** Le plan de la semaine : jours proposés, séances faites, manquées, décalées ; biche et citation du jour. */
import { type EntreeJournal, type EtatApp, seancesDeLaSemaine } from './app';
import { type SeanceAPlacer, avertissement, placerSemaine, respecteLesRegles, versAPlacer } from './calendrier';
import { type IdSeance, type Seance } from './programme';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe, numeroCitation, palierBiche } from './rythme';
import { semaineDuProgramme } from './semaine';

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

export function biche(app: EtatApp, aujourdhui: DateISO): { palier: number; eveillee: boolean } {
  const dates = app.journal.map((j) => j.date);
  const plan = planDeLaSemaine(app, aujourdhui);
  const eveillee = dates.includes(aujourdhui) || plan.some((p) => p.date === aujourdhui && p.statut !== 'sautee');
  return { palier: palierBiche(app.depart, dates, aujourdhui), eveillee };
}

export function citationDuJour(app: EtatApp, aujourdhui: DateISO): number {
  return numeroCitation(semaineDuProgramme(app, aujourdhui), aujourdhui);
}

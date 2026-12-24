/** Le jour de chaque séance de la semaine, replacé quand Yléna change l'ordre, saute, décale ou ajoute une séance. */
import { type Zone, exercice } from './bibliotheque';
import { type Pose, type SeanceAPlacer, placerSemaine, respecteLesRegles, versAPlacer } from './calendrier';
import type { EtatApp, ExoJournal } from './etat';
import { type DateISO, ajouterJours, jourDeLaSemaine, lundiDe } from './rythme';
import type { IdSeance, Seance } from './seances';

interface PoseFaite extends Pose {
  enPlus: boolean;
}

/** Ce que les séances déjà faites ont travaillé : cette semaine, et le samedi et le dimanche d'avant. */
export function posesFaites(app: EtatApp, lundi: DateISO): PoseFaite[] {
  return app.journal
    .filter((j) => j.date >= ajouterJours(lundi, -2) && j.date <= ajouterJours(lundi, 6))
    .map((j) => {
      const travaille = (zone: Zone, x: ExoJournal) => x.faites > 0 && exercice(x.exo).zone === zone;
      const ajoute = (x: ExoJournal) => j.enPlus || x.emplacement.startsWith('focus-');
      const jour = jourDeLaSemaine(j.date) - (j.date < lundi ? 7 : 0);
      const fessiers = j.seance === 'fessiers-a' || j.seance === 'fessiers-b' || j.exos.some((x) => ajoute(x) && travaille('fessiers', x));
      const bras = j.exos.some((x) => travaille('bras', x));
      return { jour, enPlus: j.enPlus, s: { id: j.seance, jour, fessiers, bras, facultative: false } };
    });
}

type Jours = Map<IdSeance, number | null>;

/** Séances manquées décalées : elles prennent le jour accepté par Yléna, dès le lendemain du jour manqué. */
function decalerLesManquees(jours: Jours, restantes: SeanceAPlacer[], acceptes: Map<IdSeance, number>, j: number, dernier: boolean): void {
  for (const { id } of restantes) {
    const accepte = acceptes.get(id);
    if (accepte === undefined || (!dernier && (jours.get(id) ?? j) >= j)) continue;
    jours.set(id, accepte);
    acceptes.delete(id);
  }
}

/** Ce qui reste à faire à partir du jour `j` tient-il encore ? Règles de repos, et une seule séance par jour. */
function tientEncore(poses: Pose[], deja: PoseFaite[], prises: Set<number>): boolean {
  const jours = new Set(poses.map((p) => p.jour));
  return jours.size === poses.length && !poses.some((p) => prises.has(p.jour)) && respecteLesRegles(poses, deja);
}

/**
 * Le jour (0 à 6) de chaque séance pas encore faite ; `null` : aucun jour ne convient. La semaine est placée le lundi,
 * puis relue jour par jour : si ce qui a été fait (un autre jour que prévu, ou en plus) rend la suite contraire aux
 * règles, ce qui reste est replacé au plus près. Un jour passé sans séance ne bouge pas : la séance est « manquée ».
 */
export function joursPrevus(app: EtatApp, seances: Seance[], aujourdhui: DateISO): Jours {
  const lundi = lundiDe(aujourdhui);
  // La première semaine peut commencer un autre jour que lundi : rien n'est prévu (ni manqué) avant.
  const premierJour = app.premierJour ?? app.depart;
  const debut = premierJour > lundi ? jourDeLaSemaine(premierJour) : 0;
  const fin = jourDeLaSemaine(aujourdhui);
  const faites = posesFaites(app, lundi);
  const decisions = app.decisions.filter((d) => d.lundi === lundi);
  const sautees = new Set(decisions.filter((d) => d.date === null).map((d) => d.seance));
  const acceptes = new Map(decisions.flatMap((d) => (d.date === null ? [] : [[d.seance, jourDeLaSemaine(d.date)] as const])));
  const aPlacer = versAPlacer(seances);
  const jours: Jours = new Map();
  const placer = (l: SeanceAPlacer[], salle: number[], j: number, deja: Pose[]) => {
    const places = placerSemaine(l, salle, lundi, [], ajouterJours(lundi, j), deja);
    for (const [id, d] of places) jours.set(id, d === null ? null : jourDeLaSemaine(d));
  };
  const avant = faites.filter((f) => f.jour < 0);
  placer(aPlacer, app.joursDeSalle, debut, avant);
  for (let j = debut; j <= fin; j++) {
    const deja = faites.filter((f) => f.jour <= j);
    const duPlan = deja.filter((f) => f.jour >= 0 && !f.enPlus);
    const prises = new Set(duPlan.map((f) => f.jour));
    const restantes = aPlacer.filter((s) => !sautees.has(s.id) && !duPlan.some((f) => f.s.id === s.id));
    decalerLesManquees(jours, restantes, acceptes, j, j === fin);
    const poses = restantes.map((s) => ({ s, jour: jours.get(s.id) ?? -1 })).filter((p) => p.jour >= j);
    if (tientEncore(poses, deja, prises)) continue;
    // Au plus près des jours déjà annoncés. Une séance sans jour (`null`) a une nouvelle chance.
    const mobiles = restantes
      .filter((s) => (jours.get(s.id) ?? j) >= j)
      .map((s) => ({ ...s, jour: jours.get(s.id) ?? s.jour }))
      .sort((a, b) => a.jour - b.jour);
    const libres = app.joursDeSalle.filter((x) => !prises.has(x));
    placer(mobiles, libres, j, deja);
  }
  return jours;
}

/** Ce qui change les séances du plan : matériel absent, bilan de la semaine 13, rattrapage, semaine allégée. */
import { type Zone, PRIORITE_ZONES, exercice } from './bibliotheque';
import { EXERCICES } from './exercices';
import { type ContexteSemaine, type Seance, reserve } from './seances';

/** Nom d'une zone dans une phrase (« insister sur les bras »). */
export const NOM_ZONE: Record<Zone, string> = {
  fessiers: 'les fessiers',
  bras: 'les bras',
  dos: 'le dos',
  epaules: 'les épaules',
  abdos: 'les abdos',
  pecs: 'les pecs',
  jambes: 'les jambes',
};

/** Plafond de séries fessiers par séance : 12 au cycle 1, 14 au cycle 2. */
export function plafondFessiers(semaine: number): number {
  return semaine <= 13 ? 12 : 14;
}

function seriesZone(x: Seance, zone: Zone): number {
  return x.blocs.flatMap((b) => b.items).reduce((n, i) => n + (exercice(i.exo).zone === zone ? i.series : 0), 0);
}

function exosDeLaSeance(x: Seance): Set<string> {
  return new Set(x.blocs.flatMap((b) => b.items.map((i) => i.exo)));
}

/**
 * Remplaçant d'un exercice : un exercice qui vise les mêmes muscles, au même emplacement.
 * Incontournable ⭐ : sa variante (hip thrust machine → pont fessier en semaines 1-2, hip thrust barre ensuite).
 * Jamais un exercice déjà présent dans la séance, ni un exercice indisponible.
 */
export function remplacant(exo: string, semaine: number, dejaDansLaSeance: Set<string>, indisponibles: Set<string>): string | null {
  let candidats = exercice(exo).remplacants;
  if (exo === 'hip-thrust-machine')
    candidats = semaine <= 2 ? ['pont-fessier-au-sol', 'hip-thrust-barre'] : ['hip-thrust-barre', 'pont-fessier-au-sol'];
  const vus = new Set<string>([exo]);
  const file = [...candidats];
  while (file.length > 0) {
    const c = file.shift() as string;
    if (vus.has(c)) continue;
    vus.add(c);
    if (!indisponibles.has(c) && !dejaDansLaSeance.has(c)) return c;
    file.push(...exercice(c).remplacants); // remplaçant du remplaçant, si besoin
  }
  // En dernier recours : un exercice de la même zone qui vise un même muscle principal.
  const e = exercice(exo);
  const autre = EXERCICES.find(
    (x) =>
      x.id !== exo &&
      x.zone === e.zone &&
      x.muscles.some((m) => e.muscles.includes(m)) &&
      !indisponibles.has(x.id) &&
      !dejaDansLaSeance.has(x.id),
  );
  return autre ? autre.id : null;
}

export function appliquerIndisponibles(seances: Seance[], ctx: ContexteSemaine): Seance[] {
  const indispo = new Set(ctx.indisponibles);
  if (indispo.size === 0) return seances;
  return seances.map((x) => {
    const presents = exosDeLaSeance(x);
    const ajust: string[] = [];
    const blocs = x.blocs
      .map((b) => {
        const items = b.items.flatMap((i) => {
          if (!indispo.has(i.exo)) return [i];
          const r = remplacant(i.exo, ctx.semaine, presents, indispo);
          if (r === null) {
            // Plus aucun exercice possible pour ces muscles : l'exercice n'est plus jamais proposé.
            ajust.push(`${exercice(i.exo).nom} retiré : pas disponible dans ta salle.`);
            return [];
          }
          presents.add(r);
          ajust.push(`${exercice(r).nom} remplace ${exercice(i.exo).nom}, pas disponible dans ta salle.`);
          return [{ ...i, exo: r, illustration: r, leste: false }];
        });
        return { ...b, type: items.length === 2 ? b.type : ('exo' as const), items };
      })
      .filter((b) => b.items.length > 0);
    return { ...x, blocs, ajustements: [...x.ajustements, ...ajust] };
  });
}

/** Ajoute 1 série au premier exercice ⭐ de la zone (dans l'ordre de la semaine) qui peut la recevoir. */
export function ajouterSerie(
  seances: Seance[],
  zone: Zone,
  nb: number,
  ctx: ContexteSemaine,
  dejaServis: Set<string>,
  retirer: boolean,
  raison: string,
): { seances: Seance[]; servies: string[] } {
  const res = seances.map((x) => ({ ...x, blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i })) })) }));
  const servies: string[] = [];
  for (const x of res) {
    for (const b of x.blocs) {
      for (const i of b.items) {
        if (servies.length >= nb) return { seances: res, servies };
        const e = exercice(i.exo);
        if (e.zone !== zone || !e.incontournable || dejaServis.has(i.exo)) continue;
        if (zone === 'fessiers' && seriesZone(x, 'fessiers') + 1 > plafondFessiers(ctx.semaine)) continue;
        i.series += 1;
        x.ajustements = [...x.ajustements, `+1 série de ${e.nom} : ${raison}.`];
        servies.push(i.exo);
        dejaServis.add(i.exo);
        // Bilan : pour garder la durée, 1 série de moins à la zone la moins prioritaire de la séance.
        if (retirer) retirerUneSerie(x, zone);
      }
    }
  }
  return { seances: res, servies };
}

function retirerUneSerie(x: Seance, zoneAjoutee: Zone): void {
  const rang = (z: Zone) => PRIORITE_ZONES.indexOf(z);
  const candidats = x.blocs
    .filter((b) => b.type === 'exo') // jamais dans un superset, pour garder les paires égales
    .flatMap((b) => b.items)
    .filter((i) => rang(exercice(i.exo).zone) > rang(zoneAjoutee) && i.series >= 2)
    .sort((a, b) => rang(exercice(b.exo).zone) - rang(exercice(a.exo).zone) || b.series - a.series);
  const c = candidats[0];
  if (c) c.series -= 1;
}

export function allegerSeance(x: Seance): Seance {
  return {
    ...x,
    allegee: true,
    reserve: reserve(13),
    blocs: x.blocs.map((b) => ({ ...b, items: b.items.map((i) => ({ ...i, series: Math.ceil(i.series / 2), dropset: false })) })),
  };
}

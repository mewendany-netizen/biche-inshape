/** Les jours de salle des prochaines semaines, si Yléna garde ce rythme. Rien n'est enregistré : tout est recalculé à chaque fois. */
import { reglagesDeLEssai } from './essai';
import type { EtatApp } from './etat';
import { planDeLaSemaine } from './plan';
import { type DateISO, ajouterJours, lundiDe } from './rythme';
import { semaineReelle } from './semaine';
import type { Seance } from './seances';

export const SEMAINES_A_VENIR = 4;

export interface SemaineAVenir {
  lundi: DateISO;
  semaineProgramme: number;
  seances: { seance: Seance; date: DateISO }[];
}

/** Les données comme si la séance était faite ce jour-là, en entier. Seulement pour prévoir : jamais enregistré. */
export function faireSemblant(app: EtatApp, s: Seance, date: DateISO, enPlus = false): EtatApp {
  const exos = s.blocs.flatMap((b) =>
    b.items.map((i) => ({
      exo: i.exo,
      emplacement: b.emplacement,
      prevues: i.series,
      faites: i.series,
      series: [],
      avis: 'bien' as const,
    })),
  );
  const semaine = semaineReelle(app, date).semaineProgramme;
  const entree = { date, semaine, seance: s.id, enPlus, allegee: s.allegee, ressenti: null, exos };
  return { ...app, journal: [...app.journal, entree] };
}

/** Le plan de la semaine de `d`, puis les données comme si tout ce qui reste était fait au jour prévu. */
function derouler(app: EtatApp, d: DateISO): { seances: SemaineAVenir['seances']; apres: EtatApp } {
  const seances = planDeLaSemaine(app, d)
    .flatMap((p) => (p.date !== null && (p.statut === 'aujourdhui' || p.statut === 'a-venir') ? [{ seance: p.seance, date: p.date }] : []))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  return { seances, apres: seances.reduce((a, x) => faireSemblant(a, x.seance, x.date), app) };
}

/**
 * Les 4 semaines après celle d'aujourd'hui (avant le départ : les 4 premières). Chaque semaine est prévue avec les
 * mêmes règles que la semaine en cours, en supposant faites les séances prévues d'ici là.
 */
export function semainesAVenir(app: EtatApp, aujourdhui: DateISO): SemaineAVenir[] {
  const avantDepart = aujourdhui < app.depart;
  let a = avantDepart ? app : derouler(app, aujourdhui).apres;
  const premier = avantDepart ? lundiDe(app.depart) : ajouterJours(lundiDe(aujourdhui), 7);
  const res: SemaineAVenir[] = [];
  for (let k = 0; k < SEMAINES_A_VENIR; k++) {
    const lundi = ajouterJours(premier, 7 * k);
    const d = lundi < app.depart ? app.depart : lundi;
    const sr = semaineReelle(a, d);
    if (sr.statut === 'fin') break;
    const { seances, apres } = derouler(a, d);
    res.push({ lundi, semaineProgramme: sr.semaineProgramme, seances });
    a = apres;
  }
  return res;
}

/** Pendant l'essai : ses semaines jusqu'au vrai départ, puis les 4 premières semaines du vrai programme. */
export function semainesAVenirPendantLEssai(reel: EtatApp, essai: EtatApp, aujourdhui: DateISO): SemaineAVenir[] {
  const avantLeDepart = semainesAVenir(essai, aujourdhui)
    .map((s) => ({ ...s, seances: s.seances.filter((x) => x.date < reel.depart) }))
    .filter((s) => s.seances.length > 0);
  return [...avantLeDepart, ...semainesAVenir(reglagesDeLEssai(reel, essai), aujourdhui)];
}

/** L'enchaînement d'une séance, étape par étape : échauffement, séries, repos, questions, fin. */
import { regle } from './bibliotheque';
import { ECHAUFFEMENT_FESSIERS, ECHAUFFEMENT_HAUT, type EtapeEchauffement } from './echauffement';
import type { EtatApp } from './etat';
import { type SeancePreparee, preparer, preparerItem, terminer } from './preparation';
import { type Avis, type Deroulement, type Reponse, type Ressenti, estTermine, sauterSerie, serieCourante, valider } from './progression';
import { repondreGeneBasVentre } from './reglages';
import { type MotifRemplacement, remplacer as remplacerMoteur } from './remplacement';
import type { DateISO } from './rythme';
import type { Seance } from './seances';

export type Etape =
  | { t: 'echauffement'; i: number }
  /** Écran « Dernier effort ! 7 min » avant le finisher bras (semaines 3 à 8). */
  | { t: 'finisher'; exo: number }
  | { t: 'approche'; exo: number; i: number }
  | { t: 'serie'; exo: number }
  /** Séance test et montée série par série : « Tu aurais pu en faire combien de plus ? ». */
  | { t: 'question'; exo: number }
  | { t: 'dropset'; exo: number }
  /** `fin` : heure (ms) où le repos se termine ; `reste` : secondes restantes s'il est en pause. Pour le retrouver juste si l'app se ferme. */
  | { t: 'repos'; duree: number; apres: Etape; fin?: number | undefined; reste?: number | undefined }
  | { t: 'essai-traction' }
  | { t: 'fin' }
  | { t: 'avis' }
  | { t: 'gene' }
  | { t: 'muscles' };

export interface Film {
  date: DateISO;
  /** Heure de départ (ms), pour la durée réelle affichée à la fin. */
  debut: number;
  dureeMin: number | null;
  enPlus: boolean;
  preparee: SeancePreparee;
  deroulements: Deroulement[];
  /** Exercices passés (finisher « Passer », séance arrêtée). */
  passes: boolean[];
  etape: Etape;
  /** Séance lancée un jour déconseillé : une ligne discrète. */
  avertissement: string | null;
  ressenti: Ressenti | null;
  avis: Avis[];
  /** Réponse à « Une gêne au bas-ventre pendant la planche ? » (critère du roll-out). */
  gene: boolean | null;
  /** La séance est enregistrée dans le journal (écran des muscles). */
  enregistre: boolean;
}

export function etapesEchauffement(s: Seance): readonly EtapeEchauffement[] {
  return s.echauffement === 'fessiers' ? ECHAUFFEMENT_FESSIERS : ECHAUFFEMENT_HAUT;
}

export function nouveauFilm(
  app: EtatApp,
  seance: Seance,
  semaine: number,
  date: DateISO,
  maintenant: number,
  opts: { enPlus?: boolean; avertissement?: string | null } = {},
): Film {
  const preparee = preparer(app, seance, semaine, date);
  return {
    date,
    debut: maintenant,
    dureeMin: null,
    enPlus: opts.enPlus ?? false,
    preparee,
    deroulements: preparee.exos.map((x) => x.deroulement),
    passes: preparee.exos.map(() => false),
    etape: { t: 'echauffement', i: 0 },
    avertissement: opts.avertissement ?? null,
    ressenti: null,
    avis: preparee.exos.map(() => null),
    gene: null,
    enregistre: false,
  };
}

function role(f: Film, k: number): string | null {
  const x = f.preparee.exos[k];
  if (!x) return null;
  return f.preparee.seance.blocs.find((b) => b.emplacement === x.emplacement)?.role ?? null;
}

/** Les exercices du même bloc finisher. */
function blocFinisher(f: Film, k: number): number[] {
  const x = f.preparee.exos[k];
  if (!x) return [];
  return f.preparee.exos.map((e, j) => (e.emplacement === x.emplacement ? j : -1)).filter((j) => j >= 0);
}

export function fini(f: Film, k: number): boolean {
  const d = f.deroulements[k];
  return (f.passes[k] ?? false) || (d !== undefined && estTermine(d));
}

export function commence(f: Film, k: number): boolean {
  return (f.deroulements[k]?.reponses.length ?? 0) > 0;
}

/** Première étape d'un exercice : écran finisher, séries d'approche, puis la série. */
export function debutExo(f: Film, k: number): Etape {
  const x = f.preparee.exos[k];
  if (!x) return { t: 'fin' };
  if (role(f, k) === 'finisher' && blocFinisher(f, k)[0] === k && !commence(f, k)) return { t: 'finisher', exo: k };
  if (!commence(f, k) && x.approche.length > 0) return { t: 'approche', exo: k, i: 0 };
  return { t: 'serie', exo: k };
}

function finDeSeance(f: Film): Etape {
  return f.preparee.seance.essaiTractionSansAide ? { t: 'essai-traction' } : { t: 'fin' };
}

/** Le premier exercice pas fini, à partir du début (après l'échauffement). */
export function premiereEtapeExos(f: Film): Etape {
  const k = f.preparee.exos.findIndex((_, j) => !fini(f, j));
  return k < 0 ? finDeSeance(f) : debutExo(f, k);
}

/**
 * Après une série de l'exercice `k` : la série suivante (repos), l'autre exercice de la paire (superset : sans
 * pause, repos après la paire), l'exercice suivant (repos), ou la fin.
 */
export function suite(f: Film, k: number): Etape {
  const exos = f.preparee.exos;
  const x = exos[k];
  if (!x) return finDeSeance(f);
  const groupe = x.paire === null ? [k] : exos.map((e, j) => (e.paire === x.paire ? j : -1)).filter((j) => j >= 0);
  const pos = groupe.indexOf(k);
  for (let pas = 1; pas <= groupe.length; pas++) {
    const m = groupe[(pos + pas) % groupe.length] as number;
    if (fini(f, m)) continue;
    const tourComplet = pos + pas >= groupe.length;
    const etape: Etape = { t: 'serie', exo: m };
    return tourComplet ? { t: 'repos', duree: x.repos, apres: etape } : etape;
  }
  const dernier = Math.max(...groupe);
  const j = exos.findIndex((_, i) => i > dernier && !fini(f, i));
  if (j < 0) {
    const avant = exos.findIndex((_, i) => !fini(f, i));
    if (avant < 0) return finDeSeance(f);
    return { t: 'repos', duree: x.repos, apres: debutExo(f, avant) };
  }
  return { t: 'repos', duree: x.repos, apres: debutExo(f, j) };
}

function avecDeroulement(f: Film, k: number, d: Deroulement): Film {
  return { ...f, deroulements: f.deroulements.map((x, j) => (j === k ? d : x)) };
}

/** « Série terminée » : la série est réussie, sans rien saisir (sauf la question de la séance test). */
export function serieTerminee(f: Film, app: EtatApp): Film {
  const e = f.etape;
  if (e.t !== 'serie') return f;
  const d = f.deroulements[e.exo];
  const s = d ? serieCourante(d) : null;
  if (!d || !s) return f;
  if (s.question) return { ...f, etape: { t: 'question', exo: e.exo } };
  return apresValidation(avecDeroulement(f, e.exo, valider(d, regleDe(f, e.exo), app.materiel)), e.exo);
}

/** Réponse à « combien de plus ? ». */
export function repondre(f: Film, app: EtatApp, r: Reponse): Film {
  const e = f.etape;
  if (e.t !== 'question') return f;
  const d = f.deroulements[e.exo];
  if (!d) return f;
  return apresValidation(avecDeroulement(f, e.exo, valider(d, regleDe(f, e.exo), app.materiel, r)), e.exo);
}

function apresValidation(f: Film, k: number): Film {
  const x = f.preparee.exos[k];
  const d = f.deroulements[k];
  if (x && d && estTermine(d) && x.dropset !== null) return { ...f, etape: { t: 'dropset', exo: k } };
  return { ...f, etape: suite(f, k) };
}

/** « Passer » pendant un exercice en secondes : la série n'est pas comptée, et la suite arrive tout de suite, sans repos. */
export function passerSerie(f: Film): Film {
  const e = f.etape;
  if (e.t !== 'serie') return f;
  const d = f.deroulements[e.exo];
  if (!d) return f;
  const g = avecDeroulement(f, e.exo, sauterSerie(d));
  const apres = suite(g, e.exo);
  return { ...g, etape: apres.t === 'repos' ? apres.apres : apres };
}

/** Après le dropset (« une seule fois, sans pause »). */
export function dropsetFait(f: Film): Film {
  const e = f.etape;
  if (e.t !== 'dropset') return f;
  return { ...f, etape: suite(f, e.exo) };
}

export function regleDe(f: Film, k: number) {
  const x = f.preparee.exos[k];
  if (!x) throw new Error('exercice absent');
  return regle(x.item.exo, f.preparee.semaine);
}

/** Étape suivante pour les écrans sans série (échauffement, approche, finisher, repos, essai). */
export function etapeSuivante(f: Film): Film {
  const e = f.etape;
  switch (e.t) {
    case 'echauffement': {
      const n = etapesEchauffement(f.preparee.seance).length;
      return { ...f, etape: e.i + 1 < n ? { t: 'echauffement', i: e.i + 1 } : premiereEtapeExos(f) };
    }
    case 'finisher': {
      const x = f.preparee.exos[e.exo];
      return { ...f, etape: x && x.approche.length > 0 ? { t: 'approche', exo: e.exo, i: 0 } : { t: 'serie', exo: e.exo } };
    }
    case 'approche': {
      const x = f.preparee.exos[e.exo];
      return { ...f, etape: x && e.i + 1 < x.approche.length ? { t: 'approche', exo: e.exo, i: e.i + 1 } : { t: 'serie', exo: e.exo } };
    }
    case 'repos':
      return { ...f, etape: e.apres };
    case 'essai-traction':
      return { ...f, etape: { t: 'fin' } };
    default:
      return f;
  }
}

/** Finisher : « Passer » si elle est vidée (le récap compense la semaine suivante). */
export function passerFinisher(f: Film): Film {
  const e = f.etape;
  if (e.t !== 'finisher' && e.t !== 'serie') return f;
  const bloc = blocFinisher(f, e.exo);
  const g = { ...f, passes: f.passes.map((p, j) => p || bloc.includes(j)) };
  return { ...g, etape: suite(g, Math.max(...bloc)) };
}

/** Le finisher peut être passé à tout moment. */
export function estFinisher(f: Film, k: number): boolean {
  return role(f, k) === 'finisher';
}

/** Au moins une série faite (hors échauffement). */
export function seriesFaites(f: Film): number {
  return f.deroulements.reduce((n, d) => n + d.reponses.length, 0);
}

/** Arrêter la séance en cours : ce qui est fait est gardé, le reste est passé. */
export function arreter(f: Film): Film {
  return { ...f, passes: f.passes.map((p, j) => p || !fini(f, j)), etape: { t: 'fin' } };
}

/** Les exercices dont au moins une série a été faite (écran « Et chaque exo ? »). */
export function exosFaits(f: Film): number[] {
  return f.preparee.exos.map((_, k) => k).filter((k) => commence(f, k));
}

/** L'exercice peut être remplacé tant que sa première série n'est pas faite. */
export function peutRemplacer(f: Film, k: number): boolean {
  return !commence(f, k);
}

export function remplacerDansFilm(app: EtatApp, f: Film, k: number, motif: MotifRemplacement): { app: EtatApp; film: Film } | null {
  if (!peutRemplacer(f, k)) return null;
  const r = remplacerMoteur(app, f.preparee, k, motif, f.date);
  if (r === null) return null;
  const g: Film = {
    ...f,
    preparee: r.preparee,
    deroulements: f.deroulements.map((d, j) => (j === k ? (r.preparee.exos[k]?.deroulement ?? d) : d)),
  };
  return { app: r.app, film: { ...g, etape: debutExo(g, k) } };
}

/** Une planche faite dans la séance : la question du roll-out (« gêne au bas-ventre ? ») est posée à la fin. */
export function demanderGene(f: Film): boolean {
  return f.preparee.exos.some((x, k) => (x.item.exo === 'planche' || x.item.exo === 'planche-lestee') && commence(f, k));
}

/** Enregistre la séance dans le journal (progression de chaque exercice). */
export function enregistrerFilm(app: EtatApp, f: Film): EtatApp {
  let a = terminer(
    app,
    f.preparee,
    { deroulements: f.deroulements, ressenti: f.ressenti, avis: f.avis, enPlus: f.enPlus, dureeMin: f.dureeMin },
    f.date,
  );
  if (f.gene !== null) a = repondreGeneBasVentre(a, f.gene);
  return a;
}

export function cycleDe(f: Film): 1 | 2 {
  return f.preparee.semaine <= 13 ? 1 : 2;
}

/** Après un exercice passé sans remplaçant : l'exercice suivant. */
function etapeApresPasse(f: Film, k: number): Etape {
  const j = f.preparee.exos.findIndex((_, i) => i > k && !fini(f, i));
  const i = j >= 0 ? j : f.preparee.exos.findIndex((_, i2) => !fini(f, i2));
  if (i < 0) return { t: 'fin' };
  return { t: 'serie', exo: i };
}

/** « Passer cet exercice » (aucun remplaçant possible). */
export function passerExo(f: Film, k: number): Film {
  const g = { ...f, passes: f.passes.map((p, j) => p || j === k) };
  return { ...g, etape: g.preparee.exos.every((_, j) => fini(g, j)) ? { t: 'fin' } : etapeApresPasse(g, k) };
}

/** Le jour où l'app propose un élastique plus fin que la dernière fois (« Je n'ai pas d'élastique plus fin »). */
export function elastiquePlusFinPropose(app: EtatApp, f: Film, k: number): boolean {
  const d = f.deroulements[k];
  const charge = d && !commence(f, k) ? serieCourante(d)?.charge : undefined;
  if (charge?.type !== 'elastique') return false;
  const avant = [...app.journal]
    .reverse()
    .flatMap((j) => j.exos)
    .find((x) => x.exo === 'tractions-elastique' && x.series.length > 0)?.series[0]?.charge;
  return avant?.type === 'elastique' && charge.niveau > avant.niveau;
}

/** Le matériel vient de changer : la charge de l'exercice est recalculée, la séance continue. */
export function repreparerExo(app: EtatApp, f: Film, k: number): Film {
  const x = f.preparee.exos[k];
  const bloc = f.preparee.seance.blocs.find((b) => b.emplacement === x?.emplacement);
  if (!x || !bloc) return f;
  const nouveau = preparerItem(app, x.item, bloc, x.paire, f.preparee.seance.allegee, f.preparee.semaine, f.date);
  return {
    ...f,
    preparee: { ...f.preparee, exos: f.preparee.exos.map((y, j) => (j === k ? nouveau : y)) },
    deroulements: f.deroulements.map((y, j) => (j === k ? nouveau.deroulement : y)),
  };
}

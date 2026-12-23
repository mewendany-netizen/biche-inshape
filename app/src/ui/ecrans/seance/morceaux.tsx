/** Ce que toutes les étapes d'une séance partagent. */
import type { ComponentChildren } from 'preact';
import { exercice } from '../../../moteur/bibliotheque';
import { etapesEchauffement, fini, type Film } from '../../../moteur/film';
import type { ExoPrepare } from '../../../moteur/preparation';
import { seriesSautees } from '../../../moteur/progression';
import { BoutonRond } from '../../composants';

/** Ce que reçoit chaque étape : la séance en cours, comment avancer, le haut de l'écran, la question « Arrêter ? ». */
export interface PropsEtape {
  film: Film;
  aller: (f: Film) => void;
  haut: ComponentChildren;
  feuilleQuitter: ComponentChildren;
}

export interface PropsSeance {
  film: Film;
  setFilm: (f: Film | null) => void;
}

export function Progression(p: { film: Film; onQuitter: () => void }) {
  const f = p.film;
  const e = f.etape;
  let total: number;
  let fait: number;
  let courant: number;
  if (e.t === 'echauffement') {
    total = etapesEchauffement(f.preparee.seance).length;
    fait = e.i;
    courant = e.i;
  } else {
    total = f.preparee.exos.length;
    fait = f.preparee.exos.filter((_, k) => fini(f, k)).length;
    courant = 'exo' in e ? e.exo : fait;
  }
  return (
    <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0">
      <BoutonRond label="Quitter la séance" icone="croix" onClick={p.onQuitter} />
      <div style="flex: 1; display: flex; gap: 4px" aria-hidden="true">
        {Array.from({ length: total }, (_, k) => {
          const c =
            e.t === 'echauffement'
              ? k < fait
                ? '#2A72B5'
                : k === courant
                  ? '#8CC9A3'
                  : '#E6E1DA'
              : fini(f, k)
                ? '#2A72B5'
                : k === courant
                  ? '#8CC9A3'
                  : '#E6E1DA';
          return <span key={k} style={`flex: 1; height: 8px; border-radius: 4px; background: ${c}`} />;
        })}
      </div>
      <span style="font-size: 14px; font-weight: 800; color: #4F5659">
        {e.t === 'echauffement' ? `${e.i + 1}/${total}` : `${Math.min(total, courant + 1)}/${total}`}
      </span>
    </div>
  );
}

export function Tuile(p: { titre: string; valeur: string; jaune?: boolean; large?: boolean }) {
  const long = p.valeur.length > 9;
  return (
    <div
      style={`${p.jaune ? 'background: #FCE7A8' : 'background: #FFFFFF; box-shadow: 0 3px 10px rgba(45,52,54,.06)'}; border-radius: 20px; padding: 12px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-width: 0; ${p.large ? 'grid-column: 1 / -1' : ''}`}
    >
      <span
        style={`font-size: 12px; font-weight: 800; color: ${p.jaune ? '#6B4E00' : '#6A7175'}; text-transform: uppercase; letter-spacing: .05em; white-space: nowrap`}
      >
        {p.titre}
      </span>
      <span
        style={`font-family: Fredoka, sans-serif; font-size: ${long ? 18 : 24}px; font-weight: 600; text-align: center; line-height: 1.15`}
      >
        {p.valeur}
      </span>
    </div>
  );
}

/** Charge, répétitions et série : 3 tuiles ; une charge très longue prend toute la largeur. */
export function Tuiles(p: { charge: string; titreReps: string; reps: string; titreSerie: string; serie: string }) {
  const large = p.charge.length > 16;
  return (
    <div style={`display: grid; grid-template-columns: repeat(${large ? 2 : 3}, minmax(0, 1fr)); gap: 10px; flex-shrink: 0`}>
      <Tuile titre="Charge" valeur={p.charge} large={large} />
      <Tuile titre={p.titreReps} valeur={p.reps} />
      <Tuile titre={p.titreSerie} valeur={p.serie} jaune />
    </div>
  );
}

export function nomExo(x: ExoPrepare): string {
  return exercice(x.item.exo).nom + (x.item.leste ? ' lesté' : '');
}

/** « 2/3 ». En séance test, la 1re série (la plus légère) n'est pas comptée : elle s'affiche « Test ». `faite` : la série qui vient d'être faite. */
export function texteSerie(f: Film, k: number, faite = false): string {
  const d = f.deroulements[k];
  if (!d) return '';
  const test = d.calibrage && d.series[0]?.echauffement === true ? 1 : 0;
  const n = d.reponses.length + (faite ? 0 : 1) - test + seriesSautees(d);
  if (n <= 0) return 'Test';
  return `${Math.min(d.contexte.series, n)}/${d.contexte.series}`;
}

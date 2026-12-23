/**
 * Chronos (aucun son, aucune vibration : décision du 02/12). Repos, exercices en secondes, échauffements
 * chronométrés, « Prête ? 3, 2, 1 », « Change de côté ». Les 5 dernières secondes : couleur et taille changent.
 */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { BoutonPrincipal, BoutonSecondaire, STYLE_SECONDAIRE } from './composants';
import { Etoile, Icone, IconePause } from './icones';
import { minSec } from './dates';

/** Où en est un minuteur : `fin` = heure de fin (ms) s'il tourne, `reste` = secondes restantes s'il est en pause. */
export interface Repere {
  fin?: number | undefined;
  reste?: number | undefined;
}

/**
 * Minuteur : temps restant (s), pause. Appelle `onFin` une seule fois à zéro.
 * Il suit l'heure du téléphone (`Date.now`) : `performance.now` s'arrête quand le téléphone dort.
 */
export function useMinuteur(
  duree: number,
  onFin: () => void,
  repere: Repere = {},
  onRepere?: (r: Repere) => void,
): { restant: number; pause: boolean; basculer: () => void } {
  const depart = repere.reste ?? (repere.fin === undefined ? duree : Math.min(duree, Math.max(0, (repere.fin - Date.now()) / 1000)));
  const [restant, setRestant] = useState(depart);
  const [pause, setPause] = useState(repere.reste !== undefined);
  const reste = useRef(depart);
  const fin = useRef(0);
  const termine = useRef(false);
  const rappel = useRef(onFin);
  rappel.current = onFin;
  // Avant l'affichage : « Pause » arrête le temps tout de suite.
  useLayoutEffect(() => {
    if (pause) {
      onRepere?.({ reste: reste.current });
      return;
    }
    fin.current = Date.now() + reste.current * 1000;
    onRepere?.({ fin: fin.current });
    const tic = () => {
      const r = Math.max(0, (fin.current - Date.now()) / 1000);
      reste.current = r;
      setRestant(r);
      if (r <= 0 && !termine.current) {
        termine.current = true;
        rappel.current();
      }
    };
    tic();
    const id = setInterval(tic, 100);
    return () => clearInterval(id);
  }, [pause]);
  return { restant, pause, basculer: () => setPause((p) => !p) };
}

const CIRC = 741; // 2π × 118

function Anneau(p: { fraction: number; piste: string; couleur: string; children: ComponentChildren; curseur?: boolean }) {
  const off = CIRC * (1 - Math.max(0, Math.min(1, p.fraction)));
  const a = (-90 + 360 * Math.max(0, Math.min(1, p.fraction))) * (Math.PI / 180);
  return (
    <div style="width: min(270px, 100%, 42vh); aspect-ratio: 1; position: relative; display: flex; align-items: center; justify-content: center; flex-shrink: 0; align-self: center">
      <svg aria-hidden="true" viewBox="0 0 270 270" style="position: absolute; inset: 0; width: 100%; height: 100%">
        <circle cx="135" cy="135" r="118" fill="#FFFFFF" stroke={p.piste} stroke-width="22" />
        <circle
          cx="135"
          cy="135"
          r="118"
          fill="none"
          stroke={p.couleur}
          stroke-width="22"
          stroke-linecap="round"
          stroke-dasharray={CIRC}
          stroke-dashoffset={off}
          transform="rotate(-90 135 135)"
        />
        {p.curseur && p.fraction > 0.01 && (
          <circle cx={135 + 118 * Math.cos(a)} cy={135 + 118 * Math.sin(a)} r="9" fill="#FFFFFF" stroke={p.couleur} stroke-width="4" />
        )}
      </svg>
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px">{p.children}</div>
    </div>
  );
}

export function BoutonPause(p: { pause: boolean; onClick: () => void; style?: string; bleu?: boolean }) {
  const c = p.bleu ? '#24577E' : '#2E6B45';
  return (
    <button
      onClick={p.onClick}
      style={`${STYLE_SECONDAIRE}; ${p.bleu ? 'height: 64px; border-radius: 32px; border-color: #9CC3E2; color: #24577E; font-size: 18px' : ''}; ${p.style ?? ''}`}
    >
      {p.pause ? (
        <>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={c}>
            <path d="M7 4l13 8-13 8z" />
          </svg>
          Reprendre
        </>
      ) : (
        <>
          <IconePause couleur={c} />
          Pause
        </>
      )}
    </button>
  );
}

/** « Passer » : jamais bloquée à attendre l'app (demande de Mewen, 23/12). */
export function BoutonPasser(p: { onClick: () => void }) {
  return (
    <BoutonSecondaire onClick={p.onClick} style="flex: 1; min-width: 0; padding: 0 8px">
      Passer
    </BoutonSecondaire>
  );
}

/** Le bas de tous les chronos d'exercice. */
function PauseEtPasser(p: { pause: boolean; basculer: () => void; onPasser: () => void }) {
  return (
    <div style="margin-top: auto; align-self: stretch; display: flex; gap: 12px; flex-shrink: 0">
      <BoutonPause pause={p.pause} onClick={p.basculer} style="flex: 1; min-width: 0; padding: 0 8px" />
      <BoutonPasser onClick={p.onPasser} />
    </div>
  );
}

/** Écran de repos (maquette Repos) : chrono animé, « Ensuite », Pause et Passer. Fin : passage automatique. */
export function EcranRepos(p: {
  duree: number;
  ensuite: { titre: string; detail: string };
  onFin: () => void;
  repere: Repere;
  onRepere: (r: Repere) => void;
}) {
  const m = useMinuteur(p.duree, p.onFin, p.repere, p.onRepere);
  const fin5 = m.restant <= 5;
  return (
    <div class="ecran" style="align-items: center; gap: 20px">
      <Etoile haut={150} gauche={36} taille={18} couleur="#F7D46A" />
      <Etoile haut={420} droite={34} taille={12} couleur="#9CC3E2" />
      <Etoile haut={200} droite={60} taille={10} couleur="#8CC9A3" />
      <div class="defile" style="align-self: stretch; align-items: center; gap: 20px">
        <span style="align-self: stretch; text-align: center; font-size: 14px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #2F6E9E">
          Repos
        </span>
        <h1 style="font-size: 30px; text-align: center">Souffle un peu</h1>
        <div style="margin-top: 8px; align-self: stretch; display: flex; justify-content: center; flex-shrink: 0">
          <Anneau fraction={m.restant / p.duree} piste="#DCEEFB" couleur={fin5 ? '#2A72B5' : '#7FB3DD'} curseur>
            <span
              class={fin5 ? 'chrono-fin' : ''}
              role="timer"
              aria-live="off"
              style={`font-family: Fredoka, sans-serif; font-size: min(${fin5 ? 92 : 68}px, ${fin5 ? 24 : 18}vw, ${fin5 ? 14 : 10}vh); font-weight: 600; line-height: 1; color: ${fin5 ? '#2A72B5' : '#24577E'}`}
            >
              {minSec(m.restant)}
            </span>
            <span style="font-size: 14px; font-weight: 700; color: #4F5659">sur {minSec(p.duree)}</span>
          </Anneau>
        </div>
        <div style="align-self: stretch; background: #FFFFFF; border-radius: 24px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; box-shadow: 0 4px 14px rgba(45,52,54,.06)">
          <span style="font-size: 13px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #1D5488">Ensuite</span>
          <span style="font-family: Fredoka, sans-serif; font-size: 20px; font-weight: 600">{p.ensuite.titre}</span>
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">{p.ensuite.detail}</span>
        </div>
      </div>
      <div style="align-self: stretch; margin-top: auto; display: flex; gap: 12px; flex-shrink: 0">
        <BoutonPause pause={m.pause} onClick={m.basculer} bleu style="flex: 1; min-width: 0; padding: 0 8px" />
        <BoutonPrincipal onClick={p.onFin} style="flex: 1.4; min-width: 0; padding: 0 8px; font-size: 18px; gap: 8px">
          Passer
          <Icone nom="passer" taille={20} couleur="#FFFFFF" epaisseur={3} />
        </BoutonPrincipal>
      </div>
    </div>
  );
}

/** « Prête ? 3, 2, 1 » puis le chrono. */
export function CompteARebours(p: { haut: ComponentChildren; onFin: () => void; onPasser: () => void }) {
  const m = useMinuteur(3, p.onFin);
  return (
    <>
      {p.haut}
      <div class="defile" style="flex: 1; align-items: center; justify-content: safe center; gap: 12px">
        <span style="font-family: Fredoka, sans-serif; font-size: 36px; font-weight: 600">Prête ?</span>
        <span role="timer" style="font-family: Fredoka, sans-serif; font-size: 120px; font-weight: 600; line-height: 1; color: #2A72B5">
          {Math.max(1, Math.ceil(m.restant))}
        </span>
      </div>
      <PauseEtPasser pause={m.pause} basculer={m.basculer} onPasser={p.onPasser} />
    </>
  );
}

/** Chrono d'un exercice ou d'un échauffement en secondes (maquette Chrono). */
export function Chrono(p: { duree: number; haut: ComponentChildren; ensuite: string | null; onFin: () => void; onPasser: () => void }) {
  const m = useMinuteur(p.duree, p.onFin);
  const s = Math.ceil(m.restant);
  const fin5 = m.restant <= 5;
  return (
    <>
      {p.haut}
      <div class="defile" style="gap: 14px">
        <div style="margin-top: 6px; align-self: stretch; display: flex; justify-content: center; flex-shrink: 0">
          <Anneau fraction={(p.duree - m.restant) / p.duree} piste="#E2F1E6" couleur="#2A72B5">
            <span
              class={fin5 ? 'chrono-fin' : ''}
              role="timer"
              style={`font-family: Fredoka, sans-serif; font-size: min(${fin5 ? 120 : 88}px, ${fin5 ? 32 : 24}vw, ${fin5 ? 18 : 13}vh); font-weight: 600; line-height: 1; color: ${fin5 ? '#2A72B5' : '#24577E'}`}
            >
              {s >= 60 ? minSec(s) : s}
            </span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">secondes · sur {p.duree}</span>
          </Anneau>
        </div>
        {p.ensuite && (
          <div style="align-self: stretch; background: #FCE7A8; border-radius: 22px; padding: 14px 18px; display: flex; align-items: center; gap: 12px; flex-shrink: 0">
            <Icone nom="remplacer" taille={24} couleur="#6B4E00" epaisseur={2.2} style="flex-shrink: 0" />
            <span style="font-size: 16px; font-weight: 800; color: #4A3A00">Ensuite : {p.ensuite}</span>
          </div>
        )}
        <span style="text-align: center; font-size: 14px; font-weight: 700; color: #4F5659">L'écran passe tout seul à la suite.</span>
      </div>
      <PauseEtPasser pause={m.pause} basculer={m.basculer} onPasser={p.onPasser} />
    </>
  );
}

/** « Change de côté » : 5 s (maquette ChangeCote). */
export function ChangeCote(p: { haut: ComponentChildren; onFin: () => void; onPasser: () => void }) {
  const m = useMinuteur(5, p.onFin);
  return (
    <>
      {p.haut}
      <div class="defile" style="flex: 1; align-items: center; justify-content: safe center; gap: 18px; text-align: center">
        <div style="width: 150px; height: 150px; border-radius: 75px; background: #FCE7A8; display: flex; align-items: center; justify-content: center">
          <Icone nom="remplacer" taille={80} couleur="#6B4E00" />
        </div>
        <h1 style="font-size: 36px">Change de côté</h1>
        <span style="font-size: 18px; font-weight: 700; color: #4F5659">Côté gauche dans</span>
        <span role="timer" style="font-family: Fredoka, sans-serif; font-size: 96px; font-weight: 600; line-height: 1; color: #2A72B5">
          {Math.max(1, Math.ceil(m.restant))}
        </span>
      </div>
      <PauseEtPasser pause={m.pause} basculer={m.basculer} onPasser={p.onPasser} />
    </>
  );
}

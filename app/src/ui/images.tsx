/** Images : la biche (50 fichiers), les dessins animés des exercices, les silhouettes « Mon corps ». */
import { useEffect, useRef } from 'preact/hooks';
import { type CouleursSilhouette, VIEWBOX_SILHOUETTE, silhouetteDos, silhouetteFace } from './silhouette-formes';

// ---------------------------------------------------------------------------------------------------------
// La biche : semaine-01 à semaine-25 (éveillée), dort-01 à dort-25 (endormie)

export function srcBiche(palier: number, dort: boolean): string {
  const p = String(Math.min(25, Math.max(1, Math.round(palier)))).padStart(2, '0');
  return `./biche/${dort ? 'dort' : 'semaine'}-${p}.svg`;
}

export function Biche(p: { palier: number; dort?: boolean; taille: number }) {
  const label = `La biche, palier ${p.palier} sur 25${p.dort ? ', endormie' : ''}`;
  return <img src={srcBiche(p.palier, p.dort ?? false)} alt={label} width={p.taille} height={p.taille} style={`width: ${p.taille}px; height: ${p.taille}px; display: block`} />;
}

// ---------------------------------------------------------------------------------------------------------
// Dessins animés (dossier illustrations, scripts classiques : window.Rig)

interface DessinRig {
  id: string;
  nom: string;
  consignes?: string[];
  tempo?: number[][];
  viewBox?: string;
}
interface Rig {
  EXOS: DessinRig[];
  TEMPO: Record<string, number[][]>;
  at(tempo: number[][], t: number): { p: number; hold: number };
  render(e: DessinRig, p: number, hold: number, mini: boolean): string;
}
declare global {
  interface Window {
    Rig?: Rig;
  }
}

export function dessin(id: string): DessinRig | null {
  return window.Rig?.EXOS.find((e) => e.id === id) ?? null;
}

/** Les 3 consignes du dessin (onglet Consignes : la première est la consigne clé). */
export function consignes(id: string): string[] {
  return dessin(id)?.consignes ?? [];
}

/** Respecte le réglage « Réduire les animations » de l'iPhone. */
function animationsReduites(): boolean {
  if (typeof location !== 'undefined' && /[?&]fige\b/.test(location.search)) return true; // captures de test
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Dessin d'un exercice. `pose` fixe la position (0 = départ, 1 = arrivée) ; sinon il bouge au rythme de
 * l'exercice, du départ à l'arrivée, en douceur.
 */
export function Dessin(p: { id: string; pose?: number; mini?: boolean; label?: string; style?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const R = window.Rig;
  const e = dessin(p.id);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !R || !e) return;
    if (p.pose !== undefined || animationsReduites()) {
      svg.innerHTML = R.render(e, p.pose ?? 1, 0, p.mini ?? false);
      return;
    }
    let id = 0;
    const debut = performance.now();
    const tempo = e.tempo ?? (R.TEMPO['std'] as number[][]);
    const image = (t: number) => {
      const a = R.at(tempo, (t - debut) / 1000);
      svg.innerHTML = R.render(e, a.p, a.hold, p.mini ?? false);
      id = requestAnimationFrame(image);
    };
    id = requestAnimationFrame(image);
    return () => cancelAnimationFrame(id);
  }, [p.id, p.pose, p.mini, R, e]);
  if (!e) return <div role="img" aria-label={p.label ?? 'Dessin'} style={p.style} />;
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={p.label ?? `Animation : ${e.nom}`}
      viewBox={e.viewBox ?? '0 0 360 248'}
      preserveAspectRatio="xMidYMid meet"
      style={`width: 100%; height: 100%; display: block; ${p.style ?? ''}`}
    />
  );
}

/** Zone du dessin de la séance : 343 × 236, fond bleu ciel, coins arrondis de 28. */
export function ZoneDessin(p: { id: string; hauteur?: number; label?: string; souple?: boolean }) {
  // `souple` : pendant la séance, le dessin rapetisse si l'écran manque de place (le bouton reste visible).
  const h = p.hauteur ?? 236;
  const taille = p.souple ? `flex: 0 4 ${h}px; height: ${h}px; min-height: 96px` : `height: ${h}px; flex-shrink: 0`;
  return (
    <div style={`background: #DCEEFB; border-radius: 28px; ${taille}; position: relative; overflow: hidden`}>
      <Dessin id={p.id} label={p.label} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------
// Silhouettes face et dos

/** Couleurs du récap (cahier des charges : rouge foncé = très sollicité, dégradé, vert clair = pas assez). */
export const NIVEAUX = ['#B3261E', '#EF7D57', '#F7D46A', '#B8E3B0'] as const;
export const GRIS_MUSCLE = '#E4E0DA';
export const BLEU_MUSCLE = '#2A72B5';

export function Silhouettes(p: { couleurs: CouleursSilhouette; labelFace: string; labelDos: string; titres?: boolean; hauteur?: number }) {
  const h = p.hauteur ?? 300;
  const w = Math.round((h * 140) / 300);
  const une = (titre: string, label: string, html: string) => (
    <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0">
      {p.titres && <span style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: #5F676B">{titre}</span>}
      <svg role="img" aria-label={label} width={w} height={h} viewBox={VIEWBOX_SILHOUETTE} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
  return (
    <>
      {une('Face', p.labelFace, silhouetteFace(p.couleurs))}
      {une('Dos', p.labelDos, silhouetteDos(p.couleurs))}
    </>
  );
}

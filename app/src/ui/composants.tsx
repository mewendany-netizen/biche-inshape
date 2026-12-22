/** Petits morceaux communs à tous les écrans (styles repris des maquettes). */
import type { ComponentChildren, JSX } from 'preact';
import { useCtx, type Ecran } from './contexte';

// ---------------------------------------------------------------------------------------------------------
// Icônes (tracés des maquettes)

const ICONES = {
  retour: <path d="M15 5l-7 7 7 7" />,
  croix: <path d="M6 6l12 12M18 6L6 18" />,
  droite: <path d="M9 5l7 7-7 7" />,
  passer: <path d="M5 5l7 7-7 7M13 5l7 7-7 7" />,
  check: <path d="M5 12l5 5L20 7" />,
  remplacer: <path d="M4 9h13l-3-3M20 15H7l3 3" />,
  maison: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  corps: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <path d="M8 10h8l-1 6h-2l-1 6-1-6H9z" />
    </>
  ),
  haltere: <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />,
  notes: (
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M9 9h6M9 13h6M9 17h3" />
    </>
  ),
  reglages: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </>
  ),
  cible: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  loupe: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4 4" />
    </>
  ),
  cadenas: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  personne: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <path d="M12 8v7M8 11h8M9 21l3-6 3 6" />
    </>
  ),
};
export type NomIcone = keyof typeof ICONES;

export function Icone(p: { nom: NomIcone; taille?: number; couleur?: string; epaisseur?: number; style?: string }) {
  const t = p.taille ?? 22;
  return (
    <svg aria-hidden="true" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke={p.couleur ?? 'currentColor'} stroke-width={p.epaisseur ?? 2} stroke-linecap="round" stroke-linejoin="round" style={p.style}>
      {ICONES[p.nom]}
    </svg>
  );
}

export function IconePlay(p: { taille?: number; couleur?: string }) {
  const t = p.taille ?? 20;
  return (
    <svg aria-hidden="true" width={t} height={t} viewBox="0 0 24 24" fill={p.couleur ?? '#FFFFFF'}>
      <path d="M7 4l13 8-13 8z" />
    </svg>
  );
}

export function IconePause(p: { couleur: string; taille?: number }) {
  const t = p.taille ?? 18;
  return (
    <svg aria-hidden="true" width={t} height={t} viewBox="0 0 24 24" fill={p.couleur}>
      <rect x="6" y="4" width="4" height="16" rx="1.5" />
      <rect x="14" y="4" width="4" height="16" rx="1.5" />
    </svg>
  );
}

/** Petite étoile décorative des maquettes. */
export function Etoile(p: { haut: number; gauche?: number; droite?: number; taille: number; couleur: string }) {
  const pos = `top: ${p.haut}px; ${p.gauche !== undefined ? `left: ${p.gauche}px` : `right: ${p.droite ?? 0}px`}`;
  return (
    <svg class="etoile" aria-hidden="true" width={p.taille} height={p.taille} viewBox="0 0 24 24" style={pos}>
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill={p.couleur} />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------------
// Boutons

const ROND = 'width: 44px; height: 44px; border-radius: 22px; border: none; background: #FFFFFF; box-shadow: 0 2px 8px rgba(45,52,54,.08); display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 0';

export function BoutonRond(p: { label: string; icone: NomIcone; onClick: () => void; style?: string }) {
  return (
    <button aria-label={p.label} onClick={p.onClick} style={`${ROND}; ${p.style ?? ''}`}>
      <Icone nom={p.icone} taille={20} couleur="#2D3436" epaisseur={2.4} />
    </button>
  );
}

export const STYLE_PRINCIPAL =
  'height: 64px; border: none; border-radius: 32px; background: #2A72B5; color: #FFFFFF; font-size: 20px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 6px 0 #1D5488; padding: 0 16px';
export const STYLE_SECONDAIRE =
  'height: 56px; border: 2px solid #8CC9A3; border-radius: 28px; background: #FFFFFF; color: #2E6B45; font-size: 17px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 16px';

export function BoutonPrincipal(p: { children: ComponentChildren; onClick: () => void; disabled?: boolean; style?: string; label?: string }) {
  return (
    <button onClick={p.onClick} disabled={p.disabled} aria-label={p.label} style={`${STYLE_PRINCIPAL}; ${p.style ?? ''}`}>
      {p.children}
    </button>
  );
}

export function BoutonSecondaire(p: { children: ComponentChildren; onClick: () => void; disabled?: boolean; style?: string }) {
  return (
    <button onClick={p.onClick} disabled={p.disabled} style={`${STYLE_SECONDAIRE}; ${p.style ?? ''}`}>
      {p.children}
    </button>
  );
}

/** Lien texte discret (souligné). */
export function LienDiscret(p: { children: ComponentChildren; onClick: () => void; style?: string }) {
  return (
    <button onClick={p.onClick} style={`align-self: center; min-height: 44px; border: none; background: none; color: #5F676B; font-size: 14px; font-weight: 700; text-decoration: underline; ${p.style ?? ''}`}>
      {p.children}
    </button>
  );
}

// ---------------------------------------------------------------------------------------------------------
// Mise en page

/** En-tête : bouton retour et titre (Calendrier, Ma biche, Réglages…). */
export function Entete(p: { titre: string; onRetour?: () => void; taille?: number; droite?: ComponentChildren }) {
  const { retour } = useCtx();
  return (
    <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0">
      <BoutonRond label="Retour" icone="retour" onClick={p.onRetour ?? retour} />
      <h1 style={`flex: 1; font-size: ${p.taille ?? 28}px; line-height: 1.1`}>{p.titre}</h1>
      {p.droite}
    </div>
  );
}

export const CARTE = 'background: #FFFFFF; border-radius: 28px; box-shadow: 0 6px 20px rgba(45,52,54,.08)';
export const CARTE_LEGERE = 'background: #FFFFFF; border-radius: 24px; box-shadow: 0 4px 14px rgba(45,52,54,.06)';
export const SURTITRE = 'font-size: 13px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase';

export function Surtitre(p: { children: ComponentChildren; couleur?: string; style?: string }) {
  return <span style={`${SURTITRE}; color: ${p.couleur ?? '#1D5488'}; ${p.style ?? ''}`}>{p.children}</span>;
}

/** Barre d'onglets du bas : Accueil, Mon corps, Exercices, Notes. */
export function BarreOnglets(p: { actif: 'accueil' | 'corps' | 'exercices' | 'notes' }) {
  const { remplacerPar } = useCtx();
  const onglets: { id: 'accueil' | 'corps' | 'exercices' | 'notes'; nom: string; icone: NomIcone }[] = [
    { id: 'accueil', nom: 'Accueil', icone: 'maison' },
    { id: 'corps', nom: 'Mon corps', icone: 'corps' },
    { id: 'exercices', nom: 'Exercices', icone: 'haltere' },
    { id: 'notes', nom: 'Notes', icone: 'notes' },
  ];
  return (
    <nav style="margin-top: auto; flex-shrink: 0; background: #FFFFFF; border-radius: 28px; padding: 8px; display: flex; justify-content: space-between; box-shadow: 0 4px 16px rgba(45,52,54,.08)">
      {onglets.map((o) => {
        const actif = o.id === p.actif;
        return (
          <button
            key={o.id}
            aria-current={actif ? 'page' : undefined}
            onClick={() => remplacerPar({ nom: o.id } as Ecran)}
            style={`flex: 1; min-height: 52px; border: none; border-radius: 22px; ${actif ? 'background: #E2F1E6; color: #2E6B45; font-weight: 800' : 'background: none; color: #4F5659; font-weight: 700'}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 12px; padding: 0`}
          >
            <Icone nom={o.icone} />
            {o.nom}
          </button>
        );
      })}
    </nav>
  );
}

/** Feuille qui monte du bas (séance manquée, Remplacer, confirmations). */
export function Feuille(p: { children: ComponentChildren; onFermer?: () => void; label: string }) {
  return (
    <div class="feuille-fond" role="dialog" aria-modal="true" aria-label={p.label} onClick={(e) => e.target === e.currentTarget && p.onFermer?.()}>
      <div class="feuille">
        <span class="poignee" />
        {p.children}
      </div>
    </div>
  );
}

/** Groupe de choix (boutons à bascule) : jours de salle, ressenti, avis… */
export function Choix<T extends string | number>(p: {
  options: { valeur: T; label: string }[];
  valeur: T | null;
  onChoix: (v: T) => void;
  style?: (actif: boolean, v: T) => string;
}) {
  return (
    <>
      {p.options.map((o) => {
        const actif = o.valeur === p.valeur;
        return (
          <button key={String(o.valeur)} aria-pressed={actif} onClick={() => p.onChoix(o.valeur)} style={p.style?.(actif, o.valeur)}>
            {o.label}
          </button>
        );
      })}
    </>
  );
}

export function Puce(p: { children: ComponentChildren; fond?: string; couleur?: string }) {
  return <span style={`font-size: 14px; font-weight: 800; background: ${p.fond ?? '#E2F1E6'}; color: ${p.couleur ?? '#2E6B45'}; padding: 6px 12px; border-radius: 14px`}>{p.children}</span>;
}

export type Enfants = ComponentChildren;
export type Style = JSX.CSSProperties | string;

/** Les icônes dessinées des maquettes. */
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
    <svg
      aria-hidden="true"
      width={t}
      height={t}
      viewBox="0 0 24 24"
      fill="none"
      stroke={p.couleur ?? 'currentColor'}
      stroke-width={p.epaisseur ?? 2}
      stroke-linecap="round"
      stroke-linejoin="round"
      style={p.style}
    >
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

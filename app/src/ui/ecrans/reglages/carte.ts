import type { ComponentChildren } from 'preact';

/** Chaque carte des réglages demande à l'écran de montrer une feuille par-dessus (`null` la ferme). */
export interface PropsCarte {
  montrer: (feuille: ComponentChildren) => void;
}

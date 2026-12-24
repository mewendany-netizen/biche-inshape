/**
 * Le matériel d'Yléna : « Mes haltères », « Mon plus petit disque » et « Mon matériel ».
 * Cahier des charges, onglet Semaine type : « Un pas de charge », « Presse, barre et vrais poids »,
 * « Mon matériel » (décision du 09/12).
 *
 * Tous les poids sont en grammes (entiers) : jamais de calcul en virgule flottante sur un poids.
 */

/** Un poids en grammes (entier positif ou nul). */
export type Grammes = number;

/** Tailles possibles du plus petit disque de la salle. */
export type TailleDisque = 1250 | 2500 | 5000;

export type TypeMachine = 'crans' | 'disques';

export interface ReglageMachine {
  type: TypeMachine;
  /** Poids à vide (chariot, levier) pour une machine à disques. `null` = « Je ne sais pas ». */
  vide: Grammes | null;
}

export interface Materiel {
  /** « Mes haltères » : poids disponibles, un haltère à la fois. */
  halteres: Grammes[];
  /** « Mon plus petit disque » : 2,5 kg par défaut (décision du 09/12). */
  plusPetitDisque: TailleDisque;
  /** Poids à vide des barres. `null` = « Je ne sais pas ». */
  barres: { droite: Grammes | null; ez: Grammes | null };
  /** Type et poids à vide de chaque machine, par identifiant de machine. Absente = à crans (à disques pour la presse et les mollets). */
  machines: Record<string, ReglageMachine>;
}

/** « Mes haltères » par défaut : 1 à 10 kg de 1 en 1, puis 12, 14 et 16 kg. */
export const HALTERES_DEFAUT: readonly Grammes[] = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 14000, 16000];

/** Valeurs par défaut des barres. */
export const BARRE_DROITE_DEFAUT: Grammes = 20000;
export const BARRE_EZ_DEFAUT: Grammes = 7000;

/**
 * Valeurs prises quand Yléna répond « Je ne sais pas ». Volontairement basses : le pas paraît plus gros,
 * donc les hausses sont plus lentes.
 */
export const VIDE_INCONNU = {
  presse: 20000,
  autreMachine: 10000,
  barreDroite: BARRE_DROITE_DEFAUT,
  barreEz: BARRE_EZ_DEFAUT,
} as const;

/** Identifiant de machine de la presse (presse une jambe et presse pieds hauts). */
export const MACHINE_PRESSE = 'presse';

/** Machine à mollets assise : à disques, comme la presse. */
export const MACHINE_MOLLETS = 'mollets';

/** Machines à disques tant que Yléna n'a rien réglé ; les autres sont à crans. */
const A_DISQUES: readonly string[] = [MACHINE_PRESSE, MACHINE_MOLLETS];

export function materielParDefaut(): Materiel {
  return {
    halteres: [...HALTERES_DEFAUT],
    plusPetitDisque: 2500,
    barres: { droite: BARRE_DROITE_DEFAUT, ez: BARRE_EZ_DEFAUT },
    machines: { [MACHINE_PRESSE]: { type: 'disques', vide: null } },
  };
}

/** Liste « Mes haltères » triée, sans doublon ni valeur invalide. */
export function listeHalteres(m: Materiel): Grammes[] {
  return [...new Set(m.halteres.filter((g) => Number.isInteger(g) && g > 0))].sort((a, b) => a - b);
}

export function poidsBarre(m: Materiel, barre: 'droite' | 'ez'): Grammes {
  if (barre === 'droite') return m.barres.droite ?? VIDE_INCONNU.barreDroite;
  return m.barres.ez ?? VIDE_INCONNU.barreEz;
}

export function reglageMachine(m: Materiel, machine: string): ReglageMachine {
  return m.machines[machine] ?? { type: A_DISQUES.includes(machine) ? 'disques' : 'crans', vide: null };
}

/** Poids à vide d'une machine à disques, avec la valeur prudente si inconnu. */
export function videMachine(m: Materiel, machine: string): Grammes {
  const r = reglageMachine(m, machine);
  if (r.vide !== null) return r.vide;
  return machine === MACHINE_PRESSE ? VIDE_INCONNU.presse : VIDE_INCONNU.autreMachine;
}

/** « Je n'ai pas ce disque » : 1,25 → 2,5 → 5 kg. Reste à 5 kg au-delà. */
export function disqueSuivant(t: TailleDisque): TailleDisque {
  return t === 1250 ? 2500 : 5000;
}

export function avecPlusPetitDisque(m: Materiel, t: TailleDisque): Materiel {
  return { ...m, plusPetitDisque: t };
}

export function avecHalteres(m: Materiel, halteres: Grammes[]): Materiel {
  return { ...m, halteres: [...halteres] };
}

export function avecBarre(m: Materiel, barre: 'droite' | 'ez', poids: Grammes | null): Materiel {
  return { ...m, barres: { ...m.barres, [barre]: poids } };
}

export function avecMachine(m: Materiel, machine: string, reglage: ReglageMachine): Materiel {
  return { ...m, machines: { ...m.machines, [machine]: { ...reglage } } };
}

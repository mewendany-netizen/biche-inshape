/** Les 2 échauffements (cahier des charges, onglets Zone fessiers et Zone épaules). */

export interface EtapeEchauffement {
  illustration: string;
  nom: string;
  dose: string;
  /** Durée en secondes pour les étapes chronométrées. */
  chrono: number | null;
}

export const ECHAUFFEMENT_FESSIERS: readonly EtapeEchauffement[] = [
  { illustration: 'echauf-montee-jambe-mur', nom: 'Montée de jambe tendue, assise dos au mur', dose: '10 par jambe', chrono: null },
  {
    illustration: 'echauf-90-90-genoux-dresses',
    nom: 'Passage 90/90 vers genoux dressés',
    dose: '5 par côté, tenir 3 s en haut',
    chrono: null,
  },
  { illustration: 'echauf-90-90-jambe-arriere', nom: 'Levé de la jambe arrière en position 90/90', dose: '10 par côté', chrono: null },
  { illustration: 'echauf-rock-back', nom: 'Rock back adducteurs', dose: '10 par côté', chrono: null },
  { illustration: 'echauf-papillon-leste', nom: 'Papillon lesté', dose: '45 s', chrono: 45 },
  {
    illustration: 'echauf-passage-jambe-halteres',
    nom: 'Passage de jambe tendue par-dessus deux haltères',
    dose: '5 par jambe',
    chrono: null,
  },
  { illustration: 'echauf-pont-fessier', nom: 'Pont fessier au poids du corps', dose: '15', chrono: null },
];

export const ECHAUFFEMENT_HAUT: readonly EtapeEchauffement[] = [
  { illustration: 'echauf-cercles-bras', nom: 'Cercles de bras et de poignets', dose: '20 s', chrono: 20 },
  {
    illustration: 'echauf-rotation-buste-4-pattes',
    nom: 'Rotation du buste à quatre pattes, main derrière la tête',
    dose: '8 par côté',
    chrono: null,
  },
  { illustration: 'echauf-pompes-scapulaires', nom: 'Pompes scapulaires, mains sur un banc', dose: '10', chrono: null },
  { illustration: 'echauf-ecartes-elastique', nom: "Écartés à l'élastique, bras tendus", dose: '15', chrono: null },
  {
    illustration: 'echauf-rotations-externes',
    nom: "Rotations externes à l'élastique, coude collé au corps",
    dose: '12 par bras',
    chrono: null,
  },
  { illustration: 'echauf-tirage-haut-elastique', nom: "Tirage haut à l'élastique vers le visage", dose: '12', chrono: null },
  { illustration: 'echauf-bird-dog', nom: 'Bird dog', dose: '5 par côté', chrono: null },
];

/**
 * Textes des charges, en français. Exemples du cahier des charges :
 * « 22,5 kg (barre + 1,25 kg de chaque côté) », « Chariot + 2,5 kg de chaque côté ».
 */
import type { Charge } from './charges';
import { type Grammes, type Materiel, MACHINE_PRESSE, poidsBarre } from './materiel';

/** 2500 → « 2,5 kg », 1250 → « 1,25 kg », 20000 → « 20 kg ». Jamais d'arrondi caché. */
export function kg(g: Grammes): string {
  const entier = Math.floor(g / 1000);
  const reste = g % 1000;
  if (reste === 0) return `${entier} kg`;
  const dec = String(reste).padStart(3, '0').replace(/0+$/, '');
  return `${entier},${dec} kg`;
}

export function texteCharge(c: Charge, m: Materiel): string {
  switch (c.type) {
    case 'halteres':
      return c.nb === 2 ? `2 × ${kg(c.g)}` : kg(c.g);
    case 'barre': {
      const nom = c.barre === 'ez' ? 'barre EZ' : 'barre';
      const total = poidsBarre(m, c.barre) + 2 * c.parCote;
      if (c.parCote === 0) return `${kg(total)} (${nom} seule)`;
      return `${kg(total)} (${nom} + ${kg(c.parCote)} de chaque côté)`;
    }
    case 'disques': {
      const nom = c.machine === MACHINE_PRESSE ? 'Chariot' : 'Machine';
      if (c.parCote === 0) return c.machine === MACHINE_PRESSE ? 'Chariot seul' : 'Machine à vide';
      return `${nom} + ${kg(c.parCote)} de chaque côté`;
    }
    case 'crans':
      return `Cran ${c.cran}`;
    case 'corps':
      if (c.lest === null) return 'Poids du corps';
      return c.lest.nb === 2 ? `Poids du corps + 2 × ${kg(c.lest.g)}` : `Poids du corps + ${kg(c.lest.g)}`;
    case 'elastique':
      return c.niveau === 0 ? 'Élastique le plus épais' : `Élastique n° ${c.niveau + 1}`;
    case 'liste':
      return kg(c.g);
  }
}

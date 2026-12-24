/**
 * Textes des charges, en français. Exemples du cahier des charges :
 * « 22,5 kg (barre + 1,25 kg de chaque côté) », « Chariot + 2,5 kg de chaque côté ».
 */
import { categoriePas, suivante, type Charge } from './charges';
import { MACHINE_PRESSE, poidsBarre, type Grammes, type Materiel } from './materiel';
import { type EtatExo, type RegleExo, plafondDepassement } from './progression';

/** 2500 → « 2,5 kg », 1250 → « 1,25 kg », 20000 → « 20 kg ». Jamais d'arrondi caché. */
export function kg(g: Grammes): string {
  const entier = Math.floor(g / 1000);
  const reste = g % 1000;
  if (reste === 0) return `${entier} kg`;
  const dec = String(reste).padStart(3, '0').replace(/0+$/, '');
  return `${entier},${dec} kg`;
}

/** 2500 → « 2,5 » */
export function kgSansUnite(g: number): string {
  return kg(g).replace(' kg', '');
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
/** « Prochaine hausse : 2 × 7 kg, après 15 répétitions. » (règle « Hausse de charge »). */
export function texteProchaineHausse(r: RegleExo, e: EtatExo, m: Materiel): string {
  if (e.phase.nom === 'calibrage') return 'Séance test à sa prochaine apparition : la charge se calibre toute seule.';
  if (r.equipement.type === 'elastique')
    return e.pasPlusFin ? "Tu n'as pas d'élastique plus fin : les répétitions montent." : `Élastique plus fin quand tu fais 3 × ${r.haut}.`;
  const n = suivante(e.charge, r.equipement, m);
  if (n === null)
    return r.equipement.type === 'halteres'
      ? 'Tu es au plus lourd de « Mes haltères ». Ajoute des poids dans Réglages.'
      : 'Charge la plus lourde possible : les répétitions montent.';
  const t = texteCharge(n, m);
  if (r.unite === 'secondes') return `Prochaine étape : ${t}, quand tu tiens ${r.haut} s.`;
  if (e.phase.nom === 'montee' || e.phase.nom === 'retour')
    return `Montée en cours vers ${texteCharge(e.phase.nouvelle, m)}, série par série.`;
  const cat = categoriePas(e.charge, n, m);
  if (cat === 'gros') return `Prochaine hausse : ${t}, après ${r.haut} répétitions, série par série.`;
  if (cat === 'moyen') return `Prochaine hausse : ${t}, après ${plafondDepassement(r)} répétitions.`;
  return `Prochaine hausse : ${t}, après ${r.haut} répétitions.`;
}

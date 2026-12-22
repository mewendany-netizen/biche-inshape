/** Vérification indépendante du moteur : une charge existe-t-elle vraiment dans la salle ? */
import type { Charge } from '../src/moteur/charges';
import { type Materiel, listeHalteres, reglageMachine } from '../src/moteur/materiel';
import type { RegleExo } from '../src/moteur/progression';
/** Vérification indépendante du moteur : la charge existe-t-elle dans le matériel ? */
export function estReelle(c: Charge, r: RegleExo, m: Materiel): boolean {
  const eq = r.equipement;
  switch (c.type) {
    case 'halteres':
      return eq.type === 'halteres' && c.nb === eq.nb && listeHalteres(m).includes(c.g);
    case 'barre':
      return eq.type === 'barre' && c.barre === eq.barre && c.parCote >= 0 && c.parCote % m.plusPetitDisque === 0;
    case 'disques':
      return (
        eq.type === 'machine' && reglageMachine(m, c.machine).type === 'disques' && c.parCote >= 0 && c.parCote % m.plusPetitDisque === 0
      );
    case 'crans':
      return eq.type === 'machine' && reglageMachine(m, c.machine).type === 'crans' && Number.isInteger(c.cran) && c.cran >= 1;
    case 'corps':
      return eq.type === 'corps' && (c.lest === null || listeHalteres(m).includes(c.lest.g));
    case 'elastique':
      return eq.type === 'elastique' && Number.isInteger(c.niveau) && c.niveau >= 0;
    case 'liste':
      return eq.type === 'liste' && eq.valeurs.includes(c.g);
  }
}

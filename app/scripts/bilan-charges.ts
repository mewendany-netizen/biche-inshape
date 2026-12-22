/**
 * Bilan lisible : la charge de travail de quelques exercices au fil des 25 semaines, avec l'app complète.
 * Lancer : npm run bilan-charges
 */
import { materielParDefaut, texteCharge } from '../src/moteur';
import { PROFILS, parcourir } from '../tests/audit-charges';

const EXOS: [string, string][] = [
  ['rdl-halteres', 'RDL haltères'],
  ['hip-thrust-machine', 'Hip thrust machine'],
  ['hip-thrust-barre', 'Hip thrust barre'],
  ['elevations-laterales-halteres', 'Élévations latérales'],
  ['curl-incline-halteres', 'Curl incliné'],
  ['rowing-haltere-un-bras', 'Rowing haltère un bras'],
];
const SEMAINES = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25];
const m = materielParDefaut();
for (const p of [PROFILS[0]!, PROFILS[2]!]) {
  const pc = parcourir(p, 3, m);
  console.log(`\n=== ${p.nom} ===`);
  for (const [id, nom] of EXOS) {
    const l = pc.passages.get(id) ?? [];
    const parSemaine = SEMAINES.map((s) => {
      const x = l.filter((q) => q.semaine === s && !q.allegee).pop();
      if (!x) return null;
      const lourde = x.series.reduce((a, b) => (b.charge && JSON.stringify(b.charge) > '' && (a === null || texteCharge(b.charge, m).length >= 0) ? (a === null ? b : a) : a), null as null | (typeof x.series)[number]);
      const groupes = [...new Set(x.series.map((y) => `${texteCharge(y.charge, m)} × ${y.cible}`))];
      void lourde;
      return `S${s} ${groupes.join(' + ')}${x.test ? ' (test)' : ''}`;
    }).filter(Boolean);
    console.log(`${nom} : ${parSemaine.join(' | ')}`);
  }
}

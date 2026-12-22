/** npm run apercu : les charges montent sur 25 semaines. */
import { materielParDefaut } from '../src/moteur/materiel';
import { type EtatExo, type RegleExo, cloturer, demarrer, estTermine, nouvelEtat, serieCourante, valider } from '../src/moteur/progression';
import { texteCharge } from '../src/moteur/textesCharges';
const M = materielParDefaut();
const base = { unite: 'reps' as const, incrementLarge: false, depassementLarge: false, grosExo: false };
const exos: [string, RegleExo, number, (s: number) => number][] = [
  [
    'Élévations latérales (10-20)',
    {
      ...base,
      id: 'el',
      equipement: { type: 'halteres', nb: 2, depart: 1000 },
      bas: 10,
      haut: 20,
      incrementLarge: true,
      depassementLarge: true,
    },
    1,
    (s) => (s <= 2 ? 2 : 4),
  ],
  [
    'RDL haltères (10-12)',
    { ...base, id: 'rdl', equipement: { type: 'halteres', nb: 2, depart: 2000 }, bas: 10, haut: 12, grosExo: true },
    1,
    (s) => (s <= 2 ? 2 : 3),
  ],
  [
    'Hip thrust barre (8-12), dès S3',
    { ...base, id: 'ht', equipement: { type: 'barre', barre: 'droite' }, bas: 8, haut: 12, grosExo: true },
    3,
    (s) => (s <= 8 ? 3 : 4),
  ],
  [
    'Chest press machine (8-12)',
    { ...base, id: 'cp', equipement: { type: 'machine', machine: 'cp' }, bas: 8, haut: 12 },
    1,
    (s) => (s <= 2 ? 2 : 3),
  ],
];
for (const [nom, r, debut, series] of exos) {
  let e: EtatExo = nouvelEtat(r, M);
  const lignes: string[] = [];
  for (let s = debut; s <= 25; s++) {
    if (s === 13) {
      lignes.push(`  S13 : semaine de transition (−10 %)`);
      continue;
    }
    let d = demarrer(r, e, M, { series: series(s), allegee: false });
    const plan = d.series.map((x) => `${texteCharge(x.charge, M)} × ${x.cible}`);
    while (!estTermine(d)) {
      const x = serieCourante(d)!;
      d = valider(d, r, M, x.question ? '2-4' : null);
    }
    if (d.calibrage) plan.splice(0, plan.length, ...d.series.map((x) => `${texteCharge(x.charge, M)} × ${x.cible}`));
    lignes.push(`  S${String(s).padStart(2)} : ${[...new Set(plan)].join(' / ')}${d.calibrage ? '  (séance test)' : ''}`);
    e = cloturer(r, e, M, d, { ressenti: 'bien', avis: 'bien', semaine: s, cycle: s <= 13 ? 1 : 2 });
  }
  console.log(`\n${nom}\n${lignes.join('\n')}`);
}

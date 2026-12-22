/** Écrit les données des captures (scénarios et liste des écrans) pour webkit.py. Usage : npm run captures */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ECRANS } from '../e2e/ecrans';
import { SCENARIOS } from '../tests/scenarios';
import { ecrireFichier } from '../src/stockage/donnees';

const dossier = join(import.meta.dirname, 'donnees');
const DATE = new Date('2026-12-01T00:00:00Z');
mkdirSync(dossier, { recursive: true });
for (const [nom, s] of Object.entries(SCENARIOS)) {
  const etat = s.etat();
  writeFileSync(
    join(dossier, `${nom}.json`),
    JSON.stringify({
      date: s.date,
      fichier: ecrireFichier(etat, DATE),
      film: s.film?.(etat) ?? null,
      essai: s.essai ? ecrireFichier(s.essai(), DATE) : null,
    }),
  );
}
writeFileSync(join(dossier, 'ecrans.json'), JSON.stringify(ECRANS));

/** Chaque exercice de la bibliothèque a son dessin, son nom et ses consignes. */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../src/moteur/exercices';
import { ECHAUFFEMENT_FESSIERS, ECHAUFFEMENT_HAUT } from '../src/moteur/echauffement';
import { semaineType } from '../src/moteur/programme';
import { contexteSemaine } from '../src/moteur/seances';

const DOSSIER = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'illustrations');
const sources = readdirSync(DOSSIER)
  .filter((f) => /^exos-lot\d+\.js$/.test(f))
  .map((f) => readFileSync(join(DOSSIER, f), 'utf8'))
  .join('\n');

const chaine = `(?:'((?:[^'\\\\]|\\\\.)*)'|"((?:[^"\\\\]|\\\\.)*)")`;
const dessins = new Map<string, string>();
for (const m of sources.matchAll(new RegExp(`id: '([a-z0-9-]+)',\\s*nom: ${chaine}`, 'g')))
  dessins.set(m[1] as string, (m[2] ?? m[3]) as string);
for (const m of sources.matchAll(new RegExp(`pressExo\\('([a-z0-9-]+)', ${chaine}`, 'g')))
  dessins.set(m[1] as string, (m[2] ?? m[3]) as string);

describe('Moteur ↔ dessins', () => {
  it('les 93 dessins sont lus', () => {
    expect(dessins.size).toBe(93);
  });
  it('chaque exercice de la bibliothèque a son dessin, sous le même nom officiel', () => {
    for (const e of EXERCICES) {
      expect(dessins.has(e.illustration), e.id).toBe(true);
      expect(dessins.get(e.illustration), e.id).toBe(e.nom);
    }
  });
  it('chaque dessin demandé par le programme existe (25 semaines, formules 3 et 4)', () => {
    for (let w = 1; w <= 25; w++) {
      for (const formule of [3, 4] as const) {
        for (const x of semaineType(contexteSemaine(w, { formule }))) {
          for (const i of x.blocs.flatMap((b) => b.items)) expect(dessins.has(i.illustration), `S${w} ${i.illustration}`).toBe(true);
        }
      }
    }
  });
  it("chaque étape d'échauffement a son dessin, sous le même nom", () => {
    for (const e of [...ECHAUFFEMENT_FESSIERS, ...ECHAUFFEMENT_HAUT]) {
      expect(dessins.has(e.illustration), e.illustration).toBe(true);
      expect(dessins.get(e.illustration), e.illustration).toBe(e.nom);
    }
    expect(ECHAUFFEMENT_FESSIERS.length).toBe(7);
    expect(ECHAUFFEMENT_HAUT.length).toBe(7);
  });
  it('les versions lestées ont leur propre dessin', () => {
    expect(dessins.get('step-up-leste')).toBe('Step-up lesté');
    expect(dessins.get('split-squat-bulgare-leste')).toBe('Split squat bulgare lesté');
  });
});

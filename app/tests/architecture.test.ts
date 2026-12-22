/** L'arborescence écrite dans ARCHITECTURE.md est la vraie, et chaque fichier dit son rôle. */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const DOSSIERS = 'src tests e2e captures scripts';

/** Les fichiers suivis ou nouveaux, sans ceux que git ignore ni les images de référence. */
function fichiersReels(): string[] {
  const liste = execSync(`git ls-files --cached --others --exclude-standard ${DOSSIERS}`, { encoding: 'utf8' });
  const supprimes = new Set(execSync(`git ls-files --deleted ${DOSSIERS}`, { encoding: 'utf8' }).split('\n'));
  return liste.split('\n').filter((f) => f && !supprimes.has(f) && !f.startsWith('captures/references/'));
}

/** Lit le bloc « arborescence » : 2 espaces par niveau, un dossier finit par « / ». */
function fichiersEcrits(): string[] {
  const bloc = /```arborescence\n([\s\S]*?)```/.exec(readFileSync('../ARCHITECTURE.md', 'utf8'))![1]!;
  const chemin: string[] = [];
  const fichiers: string[] = [];
  for (const ligne of bloc.split('\n').filter(Boolean)) {
    const niveau = /^ */.exec(ligne)![0].length / 2;
    const nom = ligne.trim().split(/\s/)[0]!;
    chemin.length = niveau;
    if (nom.endsWith('/')) chemin[niveau] = nom;
    else fichiers.push(chemin.join('') + nom);
  }
  return fichiers;
}

it('ARCHITECTURE.md liste exactement les fichiers du projet', () => {
  expect(fichiersEcrits().sort()).toEqual(fichiersReels().sort());
});

it('chaque fichier de code dit son rôle en une phrase', () => {
  const muets = fichiersReels().filter((f) => /\.(ts|tsx|js|mjs|py)$/.test(f) && !/^(\/\*\*|\/\/|""")/m.test(readFileSync(f, 'utf8')));
  expect(muets).toEqual([]);
});

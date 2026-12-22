// Après `vite build` : écrit dist/sw.js, le service worker qui garde toute l'app dans le téléphone (hors connexion).
// La liste des fichiers et leur empreinte donnent le nom du cache : une nouvelle version = un nouveau cache.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = process.argv[2] ?? fileURLToPath(new URL('../dist', import.meta.url));
const fichiers = [];
const parcourir = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (f !== 'sw.js') fichiers.push(relative(dist, p).split('\\').join('/'));
  }
};
parcourir(dist);
fichiers.sort();
const h = createHash('sha256');
for (const f of fichiers) h.update(f).update(readFileSync(join(dist, f)));
const version = h.digest('hex').slice(0, 12);
const liste = ['./', ...fichiers.filter((f) => f !== 'index.html').map((f) => `./${f}`)];
const modele = readFileSync(fileURLToPath(new URL('./sw-modele.js', import.meta.url)), 'utf8');
writeFileSync(join(dist, 'sw.js'), modele.replace('__VERSION__', version).replace('__FICHIERS__', JSON.stringify(liste)));
console.log(`sw.js : version ${version}, ${liste.length} fichiers`);

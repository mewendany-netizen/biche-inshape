// Copie les dessins animés (dossier illustrations/ du dépôt) dans public/illustrations pour l'app.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const source = join(ici, '..', '..', 'illustrations');
const cible = join(ici, '..', 'public', 'illustrations');
mkdirSync(cible, { recursive: true });
const fichiers = readdirSync(source).filter((f) => f === 'rig.js' || /^exos-lot\d+\.js$/.test(f));
for (const f of fichiers) copyFileSync(join(source, f), join(cible, f));
console.log(`${fichiers.length} fichiers de dessins copiés`);

/**
 * « Signaler un souci » (semaine d'essai) : chaque souci garde une capture de l'écran, l'heure, l'écran ouvert et un
 * petit mot d'Yléna. Mewen les reçoit dans une page à ouvrir dans n'importe quel navigateur.
 */
export interface Souci {
  id: number;
  /** Date et heure du téléphone (ISO). */
  quand: string;
  /** Date de l'app (le jour pour le programme). */
  date: string;
  ecran: string;
  texte: string;
  /** Capture de l'écran (image PNG en data URL), ou `null` si elle n'a pas pu être faite. */
  image: string | null;
  /** Détails techniques : semaine, étape de la séance, taille de l'écran, navigateur. */
  details: Record<string, string>;
}

export function lireSoucis(texte: string | null): Souci[] {
  if (!texte) return [];
  try {
    const l = JSON.parse(texte) as unknown;
    return Array.isArray(l)
      ? (l as Souci[]).filter((s) => s && typeof s.quand === 'string' && typeof s.texte === 'string' && s.details)
      : [];
  } catch {
    return [];
  }
}

export function ajouterSouci(l: Souci[], s: Omit<Souci, 'id'>): Souci[] {
  const id = l.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  return [...l, { ...s, id }];
}

function echapper(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Nom du fichier envoyé à Mewen. */
export function nomPageSoucis(aujourdhui: string): string {
  return `biche-inshape-soucis-${aujourdhui}.html`;
}

/** Une page HTML autonome : chaque souci avec son mot, sa capture et ses détails. */
export function pageSoucis(l: Souci[]): string {
  const cartes = l
    .map((s) => {
      const details = Object.entries(s.details)
        .map(([k, v]) => `<li><b>${echapper(k)}</b> : ${echapper(v)}</li>`)
        .join('');
      const image =
        s.image && s.image.startsWith('data:image/')
          ? `<img src="${echapper(s.image)}" alt="Capture de l'écran">`
          : '<p><i>Pas de capture.</i></p>';
      return `<section><h2>Souci n° ${s.id} · ${echapper(s.quand.replace('T', ' ').slice(0, 16))}</h2>
<p class="mot">${s.texte.trim() ? echapper(s.texte) : '<i>Pas de mot.</i>'}</p>
<p>Écran : <b>${echapper(s.ecran)}</b> · jour de l'app : ${echapper(s.date)}</p>${image}<ul>${details}</ul></section>`;
    })
    .join('\n');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Biche InShape · soucis signalés</title><style>body{font-family:system-ui,sans-serif;background:#FFF8F0;color:#2D3436;margin:0;padding:16px}
section{background:#fff;border-radius:20px;padding:16px;margin:0 auto 16px;max-width:720px;box-shadow:0 4px 14px rgba(45,52,54,.08)}
h1{max-width:720px;margin:0 auto 16px}h2{margin:0 0 8px;font-size:18px}.mot{font-size:17px;white-space:pre-wrap}
img{display:block;max-width:375px;width:100%;border:1px solid #E6E1DA;border-radius:12px;margin:8px 0}ul{font-size:13px;color:#4F5659}</style></head>
<body><h1>Soucis signalés (${l.length})</h1>
${cartes || '<p>Aucun souci.</p>'}
</body></html>`;
}

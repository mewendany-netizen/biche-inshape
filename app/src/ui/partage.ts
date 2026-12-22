import { type Souci, nomPageSoucis, pageSoucis } from '../stockage/soucis';

/** Partager un fichier (feuille de partage de l'iPhone : Fichiers, iCloud, AirDrop, messages), sinon le télécharger. */
export async function partagerFichier(nom: string, texte: string, type: string): Promise<'partage' | 'annule'> {
  const fichier = new File([texte], nom, { type });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier], title: nom });
      return 'partage';
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return 'annule';
      throw e;
    }
  }
  const url = URL.createObjectURL(fichier);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'partage';
}

/** Envoie les soucis à Mewen. Rend le message à montrer, ou `null` si Yléna a annulé. */
export async function envoyerSoucis(soucis: Souci[], aujourdhui: string): Promise<string | null> {
  try {
    return (await partagerFichier(nomPageSoucis(aujourdhui), pageSoucis(soucis), 'text/html')) === 'partage' ? 'Soucis envoyés ✓' : null;
  } catch {
    return "Les soucis n'ont pas pu être envoyés. Ils sont gardés : réessaie.";
  }
}

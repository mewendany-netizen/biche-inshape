
import { toPng } from 'html-to-image';

/** Capture de l'écran tel qu'il est (sans le bouton lui-même). `null` si le navigateur ne sait pas la faire. */
export async function capture(): Promise<string | null> {
  const racine = document.getElementById('app');
  if (!racine) return null;
  try {
    return await toPng(racine, {
      pixelRatio: 1,
      backgroundColor: '#FFF8F0',
      width: innerWidth,
      height: innerHeight,
      filter: (n) => !(n instanceof HTMLElement && n.dataset['pasDeCapture'] !== undefined),
    });
  } catch {
    return null;
  }
}

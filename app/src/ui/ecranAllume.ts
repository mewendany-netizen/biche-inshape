/** L'écran reste allumé pendant la séance (Wake Lock). Sans support (vieil iOS), rien ne se passe. */
import { useEffect } from 'preact/hooks';

interface Verrou {
  release(): Promise<void>;
}
type Nav = Navigator & { wakeLock?: { request(type: 'screen'): Promise<Verrou> } };

export function useEcranAllume(): void {
  useEffect(() => {
    const nav = navigator as Nav;
    if (!nav.wakeLock) return;
    let verrou: Verrou | null = null;
    let fini = false;
    const prendre = () => {
      if (fini || document.visibilityState !== 'visible') return;
      nav.wakeLock?.request('screen').then(
        (v) => {
          if (fini) void v.release();
          else verrou = v;
        },
        () => {
          // refusé (économie d'énergie…) : la séance continue
        },
      );
    };
    prendre();
    // iOS relâche le verrou quand l'app passe en arrière-plan : on le reprend au retour.
    document.addEventListener('visibilitychange', prendre);
    return () => {
      fini = true;
      document.removeEventListener('visibilitychange', prendre);
      void verrou?.release().catch(() => undefined);
    };
  }, []);
}

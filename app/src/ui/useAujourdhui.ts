import { useEffect, useState } from 'preact/hooks';
import type { DateISO } from '../moteur/rythme';
import { jourDuTelephone } from './dates';

/** La date du jour, à jour même si l'app reste ouverte ou si le téléphone se réveille le lendemain. */
export function useAujourdhui(): DateISO {
  const [aujourdhui, setAujourdhui] = useState(jourDuTelephone());
  useEffect(() => {
    const maj = () => setAujourdhui(jourDuTelephone());
    document.addEventListener('visibilitychange', maj);
    const id = setInterval(maj, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', maj);
      clearInterval(id);
    };
  }, []);
  return aujourdhui;
}

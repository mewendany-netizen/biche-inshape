/** Les dates en toutes lettres. */
import { JOURS } from '../moteur/calendrier';
import type { DateISO } from '../moteur/rythme';

const JOURS_COURTS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_LONGS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

function parts(d: DateISO): { a: number; m: number; j: number; js: number } {
  const [a, m, j] = d.split('-').map(Number) as [number, number, number];
  const js = (new Date(Date.UTC(a, m - 1, j)).getUTCDay() + 6) % 7; // 0 = lundi
  return { a, m, j, js };
}

/** « Mer. 16 déc. » */
export function dateEntete(d: DateISO): string {
  const p = parts(d);
  return `${JOURS_COURTS[p.js]}. ${p.j} ${MOIS_COURTS[p.m - 1]}`;
}
/** « Ven 18 » */
export function jourCourt(d: DateISO): string {
  const p = parts(d);
  return `${JOURS_COURTS[p.js]} ${p.j}`;
}
/** « Lun 14 déc. » */
export function jourMois(d: DateISO): string {
  const p = parts(d);
  return `${JOURS_COURTS[p.js]} ${p.j} ${MOIS_COURTS[p.m - 1]}`;
}
/** « lun. 7 déc. 2026 » */
export function dateLongue(d: DateISO): string {
  const p = parts(d);
  return `${JOURS_COURTS[p.js]?.toLowerCase()}. ${p.j} ${MOIS_COURTS[p.m - 1]} ${p.a}`;
}
/** « samedi 19 » */
export function jourNomme(d: DateISO): string {
  const p = parts(d);
  return `${JOURS[p.js]} ${p.j}`;
}
/** « vendredi » */
export function nomDuJour(d: DateISO): string {
  return JOURS[parts(d).js] as string;
}
/** « 7 déc. » */
export function jourEtMois(d: DateISO): string {
  const p = parts(d);
  return `${p.j} ${MOIS_COURTS[p.m - 1]}`;
}
/** « Décembre 2026 » */
export function moisAnnee(a: number, m: number): string {
  const n = MOIS_LONGS[m - 1] as string;
  return `${n.charAt(0).toUpperCase()}${n.slice(1)} ${a}`;
}
export const INITIALES_JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Date du jour du téléphone (heure locale). */
export function dateLocale(maintenant: Date = new Date()): DateISO {
  const a = maintenant.getFullYear();
  const m = String(maintenant.getMonth() + 1).padStart(2, '0');
  const j = String(maintenant.getDate()).padStart(2, '0');
  return `${a}-${m}-${j}`;
}

/** « 1:24 », « 10:00 » */
export function minSec(s: number): string {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

/** Date du jour : celle du téléphone, ou `?date=2026-12-16` dans l'adresse (tests d'affichage). */
export function jourDuTelephone(): DateISO {
  try {
    const d = new URLSearchParams(location.search).get('date');
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  } catch {
    // pas d'adresse (tests)
  }
  return dateLocale();
}

/** Notes : poids corporel et notes libres. */
import { type EtatApp } from './app';
import { type DateISO } from './rythme';

export function ajouterPoids(app: EtatApp, date: DateISO, g: number): EtatApp {
  if (!Number.isInteger(g) || g <= 0) return app;
  const poids = [...app.poids.filter((p) => p.date !== date), { date, g }].sort((a, b) => (a.date < b.date ? -1 : 1));
  return { ...app, poids };
}

export function ajouterNote(app: EtatApp, date: DateISO, texte: string): EtatApp {
  const t = texte.trim();
  if (t === '') return app;
  const id = app.notes.reduce((m, n) => Math.max(m, n.id), 0) + 1;
  return { ...app, notes: [{ id, date, texte: t }, ...app.notes] };
}

export function modifierNote(app: EtatApp, id: number, texte: string): EtatApp {
  const t = texte.trim();
  return { ...app, notes: t === '' ? app.notes.filter((n) => n.id !== id) : app.notes.map((n) => (n.id === id ? { ...n, texte: t } : n)) };
}

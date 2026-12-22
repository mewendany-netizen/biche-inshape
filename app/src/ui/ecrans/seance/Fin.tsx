import { useEffect, useState } from 'preact/hooks';
import { demanderGene, exosFaits } from '../../../moteur/film';
import { biche } from '../../../moteur/plan';
import type { Ressenti } from '../../../moteur/progression';
import { lundiDe } from '../../../moteur/rythme';
import { BoutonPrincipal, CARTE } from '../../composants';
import { useCtx } from '../../contexte';
import { Biche } from '../../images';
import { texteDureeReelle } from '../../textes';
import type { PropsSeance } from './morceaux';

/** Fin de la séance : durée, « Comment c'était ? ». */
export function Fin({ film, setFilm }: PropsSeance) {
  const { app, aujourdhui } = useCtx();
  const [ressenti, setRessenti] = useState<Ressenti | null>(film.ressenti);
  const duree = film.dureeMin ?? Math.round((Date.now() - film.debut) / 60000);
  useEffect(() => {
    if (film.dureeMin === null) setFilm({ ...film, dureeMin: duree });
  }, []);
  const b = biche(app, aujourdhui);
  const dejaCetteSemaine = app.journal.filter((j) => j.date <= film.date && j.date >= lundiDe(film.date)).length;
  const rang = dejaCetteSemaine + 1;
  const message = rang === 1 ? '1re séance de la semaine. Ta biche est fière.' : `${rang}e séance de la semaine. Ta biche est fière.`;
  const options: { r: Ressenti; label: string; fond: string; c: string; bouche: string }[] = [
    { r: 'facile', label: 'Facile', fond: '#DCEEFB', c: '#24577E', bouche: 'M8 14q4 3 8 0' },
    { r: 'bien', label: 'Bien', fond: '#E2F1E6', c: '#2E6B45', bouche: 'M9 14.5h6' },
    { r: 'dur', label: 'Dur', fond: '#FFF1C9', c: '#6B4E00', bouche: 'M8 16q4-3 8 0' },
  ];
  const continuer = () => {
    const f = { ...film, ressenti, dureeMin: duree };
    if (exosFaits(f).length > 0) setFilm({ ...f, etape: { t: 'avis' } });
    else setFilm({ ...f, etape: demanderGene(f) ? { t: 'gene' } : { t: 'muscles' } });
  };
  return (
    <div class="ecran" style="align-items: center; gap: 18px">
      <svg
        aria-hidden="true"
        width="390"
        height="260"
        viewBox="0 0 390 260"
        style="position: absolute; top: 0; left: 0; pointer-events: none"
      >
        <rect x="40" y="40" width="10" height="16" rx="3" fill="#8CC9A3" transform="rotate(20 45 48)" />
        <rect x="320" y="56" width="10" height="16" rx="3" fill="#9CC3E2" transform="rotate(-25 325 64)" />
        <rect x="96" y="120" width="8" height="14" rx="3" fill="#F7D46A" transform="rotate(40 100 127)" />
        <rect x="290" y="150" width="8" height="14" rx="3" fill="#2A72B5" transform="rotate(-10 294 157)" />
        <circle cx="200" cy="30" r="5" fill="#F7D46A" />
        <circle cx="350" cy="200" r="5" fill="#8CC9A3" />
        <circle cx="30" cy="210" r="5" fill="#9CC3E2" />
      </svg>
      <div style="position: relative; margin-top: 4px">
        <Biche palier={b.palier} taille={120} />
      </div>
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center">
        <h1 style="font-size: 32px">Séance finie !</h1>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">
          {film.preparee.seance.nom} · {texteDureeReelle(duree)}
        </span>
      </div>
      <div style={`align-self: stretch; ${CARTE}; padding: 20px; display: flex; flex-direction: column; gap: 14px`}>
        <h2 style="font-size: 20px; text-align: center">Comment c'était ?</h2>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
          {options.map((o) => {
            const actif = ressenti === o.r;
            return (
              <button
                key={o.r}
                aria-pressed={actif}
                onClick={() => setRessenti(o.r)}
                style={`min-height: 88px; border: ${actif ? '3px solid #2A72B5' : 'none'}; border-radius: 22px; background: ${o.fond}; color: ${o.c}; font-size: 16px; font-weight: 800; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px`}
              >
                <svg
                  aria-hidden="true"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d={`M8.5 10h.01M15.5 10h.01${o.bouche}`} />
                </svg>
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
      <div style="align-self: stretch; background: #FCE7A8; border-radius: 24px; padding: 14px 18px; display: flex; align-items: center; gap: 12px">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" style="flex-shrink: 0">
          <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#E0A800" />
        </svg>
        <span style="font-size: 15px; font-weight: 700; line-height: 1.35; color: #4A3A00">{message}</span>
      </div>
      <BoutonPrincipal onClick={continuer} disabled={ressenti === null} style="align-self: stretch; margin-top: auto">
        Continuer
      </BoutonPrincipal>
    </div>
  );
}

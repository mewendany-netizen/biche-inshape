import { useState } from 'preact/hooks';
import { enregistrerFilm, cycleDe, demanderGene, exosFaits } from '../../../moteur/film';
import type { ExoPrepare } from '../../../moteur/preparation';
import type { Avis } from '../../../moteur/progression';
import { BoutonPrincipal, BoutonRond, BoutonSecondaire, CARTE_LEGERE } from '../../composants';
import { useCtx } from '../../contexte';
import { type PropsSeance, nomExo } from './morceaux';

/** « Et chaque exo ? » : un avis par exercice, facultatif au cycle 1. */
export function AvisParExo({ film, setFilm }: PropsSeance) {
  const { maj } = useCtx();
  const [avis, setAvis] = useState<Avis[]>(film.avis);
  const faits = exosFaits(film);
  const cycle2 = cycleDe(film) === 2;
  const complet = faits.every((k) => avis[k] !== null);
  const valider = (a: Avis[]) => {
    const f = { ...film, avis: a };
    if (demanderGene(f)) setFilm({ ...f, etape: { t: 'gene' } });
    else {
      maj((app) => enregistrerFilm(app, f));
      setFilm({ ...f, enregistre: true, etape: { t: 'muscles' } });
    }
  };
  const options: { v: Exclude<Avis, null>; fond: string; c: string }[] = [
    { v: 'trop facile', fond: '#DCEEFB', c: '#24577E' },
    { v: 'bien', fond: '#E2F1E6', c: '#2E6B45' },
    { v: 'trop dur', fond: '#FFF1C9', c: '#6B4E00' },
  ];
  return (
    <div class="ecran" style="gap: 14px">
      <div style="display: flex; align-items: center; gap: 12px">
        <BoutonRond label="Retour" icone="retour" onClick={() => setFilm({ ...film, avis, etape: { t: 'fin' } })} />
        <h1 style="flex: 1; font-size: 28px">Et chaque exo ?</h1>
      </div>
      <span style="font-size: 15px; font-weight: 700; color: #4F5659; margin-top: -6px">
        {cycle2
          ? "Une réponse par exo. L'app s'en sert pour la séance suivante."
          : "Facultatif en cycle 1. L'app s'en sert pour la séance suivante."}
      </span>
      <div class="defile">
        {faits.map((k) => {
          const x = film.preparee.exos[k] as ExoPrepare;
          return (
            <div key={k} style={`${CARTE_LEGERE}; padding: 14px; display: flex; flex-direction: column; gap: 10px`}>
              <span style="font-size: 17px; font-weight: 800">{nomExo(x)}</span>
              <div style="display: flex; gap: 6px">
                {options.map((o) => {
                  const actif = avis[k] === o.v;
                  return (
                    <button
                      key={o.v}
                      aria-pressed={actif}
                      onClick={() => setAvis(avis.map((a, j) => (j === k ? o.v : a)))}
                      style={`flex: 1; min-height: 44px; border-radius: 22px; background: ${actif ? o.fond : '#F3F1EE'}; color: ${actif ? o.c : '#4F5659'}; border: 2px solid ${actif ? '#2A72B5' : '#F3F1EE'}; font-size: 14px; font-weight: 800; padding: 0 4px`}
                    >
                      {o.v.charAt(0).toUpperCase() + o.v.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div style="display: flex; gap: 10px; align-items: center; flex-shrink: 0">
        {!cycle2 && (
          <BoutonSecondaire onClick={() => valider(film.avis.map(() => null))} style="flex: 1">
            Passer
          </BoutonSecondaire>
        )}
        <BoutonPrincipal onClick={() => valider(avis)} disabled={cycle2 && !complet} style="flex: 1.4">
          Valider
        </BoutonPrincipal>
      </div>
    </div>
  );
}

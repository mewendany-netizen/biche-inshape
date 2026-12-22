import { useState } from 'preact/hooks';
import { type Film, arreter, seriesFaites } from '../../../moteur/film';
import { BoutonPrincipal, BoutonSecondaire, Feuille } from '../../composants';
import { useCtx } from '../../contexte';
import { useEcranAllume } from '../../ecranAllume';
import { Approche } from './Approche';
import { AvisParExo } from './Avis';
import { Dropset } from './Dropset';
import { Echauffement } from './Echauffement';
import { EssaiTraction } from './EssaiTraction';
import { Fin } from './Fin';
import { Finisher } from './Finisher';
import { Gene } from './Gene';
import { type PropsEtape, type PropsSeance, Progression } from './morceaux';
import { Muscles } from './Muscles';
import { Question } from './Question';
import { Repos } from './Repos';
import { Serie } from './Serie';

/** La séance : le petit film, étape par étape (maquettes Seance, SeanceTest, Repos, Chrono, ChangeCote, Fin, AvisExos, FinMuscles). */
export function EcranSeance({ film, setFilm }: PropsSeance) {
  useEcranAllume();
  const { remplacerPar } = useCtx();
  const [quitter, setQuitter] = useState(false);
  const aller = (f: Film) => setFilm(f);

  const feuilleQuitter = quitter && (
    <Feuille label="Arrêter la séance" onFermer={() => setQuitter(false)}>
      <h2 style="font-size: 24px">Arrêter la séance ?</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        {seriesFaites(film) > 0
          ? 'Ce qui est fait est gardé. Le reste est passé, sans rattrapage.'
          : "Rien n'a encore été fait : la séance n'est pas comptée."}
      </span>
      <div style="display: flex; gap: 12px">
        <BoutonSecondaire onClick={() => setQuitter(false)} style="flex: 1">
          Continuer
        </BoutonSecondaire>
        <BoutonPrincipal
          style="flex: 1; height: 56px; font-size: 18px"
          onClick={() => {
            setQuitter(false);
            if (seriesFaites(film) === 0) {
              setFilm(null);
              remplacerPar({ nom: 'accueil' });
            } else aller({ ...arreter(film), dureeMin: Math.round((Date.now() - film.debut) / 60000) });
          }}
        >
          Arrêter
        </BoutonPrincipal>
      </div>
    </Feuille>
  );

  const props: PropsEtape = { film, aller, haut: <Progression film={film} onQuitter={() => setQuitter(true)} />, feuilleQuitter };
  switch (film.etape.t) {
    case 'echauffement':
      return <Echauffement {...props} />;
    case 'repos':
      return <Repos {...props} />;
    case 'finisher':
      return <Finisher {...props} />;
    case 'approche':
      return <Approche {...props} />;
    case 'serie':
      return <Serie {...props} />;
    case 'question':
      return <Question {...props} />;
    case 'dropset':
      return <Dropset {...props} />;
    case 'essai-traction':
      return <EssaiTraction {...props} />;
    case 'fin':
      return <Fin film={film} setFilm={setFilm} />;
    case 'avis':
      return <AvisParExo film={film} setFilm={setFilm} />;
    case 'gene':
      return <Gene film={film} setFilm={setFilm} />;
    case 'muscles':
      return <Muscles film={film} setFilm={setFilm} />;
  }
}

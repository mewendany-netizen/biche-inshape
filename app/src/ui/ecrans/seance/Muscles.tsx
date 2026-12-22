import { exosFaits } from '../../../moteur/film';
import type { ExoPrepare } from '../../../moteur/preparation';
import { musclesTravailles } from '../../../moteur/recap';
import { BoutonPrincipal, CARTE_LEGERE, Puce, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { couleursDuJour } from '../../couleurs';
import { Silhouettes } from '../../images';
import { NOM_MUSCLE } from '../../textes';
import type { PropsSeance } from './morceaux';

/** Dernier écran : les muscles travaillés aujourd'hui. */
export function Muscles({ film, setFilm }: PropsSeance) {
  const { remplacerPar } = useCtx();
  const muscles = musclesTravailles(exosFaits(film).map((k) => (film.preparee.exos[k] as ExoPrepare).item.exo));
  const couleurs = couleursDuJour(muscles);
  const face = muscles.filter((m) => ['epaules', 'pecs', 'biceps', 'abdos', 'quadriceps'].includes(m));
  const dos = muscles.filter((m) => ['fessiers', 'dos', 'triceps', 'arriereEpaule', 'ischios'].includes(m));
  const label = (vue: string, ms: string[]) =>
    `${vue} : ${ms.length ? `${ms.map((m) => NOM_MUSCLE[m as keyof typeof NOM_MUSCLE].toLowerCase()).join(', ')} travaillés aujourd'hui` : 'aucun muscle travaillé'}`;
  return (
    <div class="ecran" style="gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 2px">
        <Surtitre>Séance finie · {film.preparee.seance.nom}</Surtitre>
        <h1 style="font-size: 26px">Muscles travaillés aujourd'hui</h1>
      </div>
      <div
        style={`${CARTE_LEGERE}; padding: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); justify-items: center; flex-shrink: 1; min-height: 0`}
      >
        <Silhouettes couleurs={couleurs} labelFace={label('De face', face)} labelDos={label('De dos', dos)} />
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        {muscles.map((m) => (
          <Puce key={m}>{NOM_MUSCLE[m]}</Puce>
        ))}
      </div>
      <BoutonPrincipal
        style="margin-top: auto"
        onClick={() => {
          setFilm(null);
          remplacerPar({ nom: 'accueil' });
        }}
      >
        Retour à l'accueil
      </BoutonPrincipal>
    </div>
  );
}

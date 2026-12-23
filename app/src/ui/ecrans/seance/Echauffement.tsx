import { etapesEchauffement, etapeSuivante } from '../../../moteur/film';
import { ZoneDessin } from '../../images';
import { EtapeChronometree } from './EtapeChronometree';
import { type PropsEtape, Tuile } from './morceaux';

/** Une étape de l'échauffement guidé, avec ou sans chrono. */
export function Echauffement({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  const e = film.etape;
  if (e.t !== 'echauffement') return null;
  const etapes = etapesEchauffement(film.preparee.seance);
  const et = etapes[e.i];
  if (!et) return null;
  return (
    <EtapeChronometree
      key={`ech-${e.i}`}
      haut={haut}
      chrono={et.chrono}
      titre={et.nom}
      surtitre={`Échauffement · ${e.i + 1}/${etapes.length}`}
      cote={false}
      onFini={() => aller(etapeSuivante(film))}
      onPasser={() => aller(etapeSuivante(film))}
      feuilleQuitter={feuilleQuitter}
    >
      {haut}
      <ZoneDessin id={et.illustration} souple />
      <div class="defile" style="gap: 16px; flex: 0 1 auto">
        <h1 style="font-size: 24px; line-height: 1.15">{et.nom}</h1>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
          <Tuile titre="Échauffement" valeur={`${e.i + 1}/${etapes.length}`} jaune />
          <Tuile titre="Dose" valeur={et.dose} />
        </div>
        {film.avertissement && e.i === 0 && <span style="font-size: 14px; font-weight: 700; color: #6B4E00">{film.avertissement}</span>}
      </div>
    </EtapeChronometree>
  );
}

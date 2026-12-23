import { useState } from 'preact/hooks';
import { exercice } from '../../../moteur/bibliotheque';
import type { Charge } from '../../../moteur/charges';
import type { EtatApp } from '../../../moteur/etat';
import {
  commence,
  elastiquePlusFinPropose,
  estFinisher,
  passerFinisher,
  passerSerie,
  peutRemplacer,
  repreparerExo,
  serieTerminee,
} from '../../../moteur/film';
import { serieCourante } from '../../../moteur/progression';
import { jeNaiPasCeDisque, jeNaiPasPlusFin } from '../../../moteur/reglages';
import { ouvrirRemplacer } from '../../../moteur/remplacement';
import { texteCharge } from '../../../moteur/textesCharges';
import { BoutonPrincipal, BoutonSecondaire, Consignes, LienDiscret } from '../../composants';
import { Icone } from '../../icones';
import { useCtx } from '../../contexte';
import { ZoneDessin, consignes } from '../../images';
import { valeurCible } from '../../textes';
import { EtapeChronometree } from './EtapeChronometree';
import { FeuilleInfos } from './FeuilleInfos';
import { FeuilleRemplacer } from './FeuilleRemplacer';
import { type PropsEtape, Tuiles, nomExo, texteSerie } from './morceaux';

/** Une série : dessin, charge, répétitions, consignes, « Remplacer » et « i ». */
export function Serie({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  const { app, maj } = useCtx();
  const [infos, setInfos] = useState(false);
  const [remplacer, setRemplacer] = useState(false);
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const e = film.etape;
  if (e.t !== 'serie') return null;
  const k = e.exo;
  const x = film.preparee.exos[k];
  const d = film.deroulements[k];
  const s = d ? serieCourante(d) : null;
  if (!x || !d || !s) return null;
  const ex = exercice(x.item.exo);
  const chrono = ex.unite === 'secondes';
  const derniere = d.reponses.length + 1 === d.total;
  const disque = (s.charge.type === 'barre' || s.charge.type === 'disques') && s.charge.parCote > 0 && !commence(film, k);
  const ouvrirRemplacement = () => {
    maj((a) => ouvrirRemplacer(a, x.item.exo));
    setRemplacer(true);
  };
  /** « Je n'ai pas… » : le matériel est corrigé, la charge suit tout de suite. */
  const corriger = (a: EtatApp) => {
    maj(() => a);
    aller(repreparerExo(a, film, k));
  };
  return (
    <EtapeChronometree
      key={`serie-${k}-${d.reponses.length}-${d.total}`}
      haut={haut}
      chrono={chrono ? s.cible : null}
      titre={ex.unite === 'secondes' && ex.cote === 'cote' ? 'Côté droit' : nomExo(x)}
      surtitre={`${nomExo(x)} · série ${texteSerie(film, k).toLowerCase()}`}
      cote={ex.cote === 'cote'}
      onFini={() => aller(serieTerminee(film, app))}
      onPasser={() => aller(passerSerie(film))}
      feuilleQuitter={feuilleQuitter}
      boutonFin={
        <div style="margin-top: auto; display: flex; gap: 12px; flex-shrink: 0">
          {estFinisher(film, k) && (
            <BoutonSecondaire onClick={() => aller(passerFinisher(film))} style="flex: 1; height: 64px; border-radius: 32px">
              Passer
            </BoutonSecondaire>
          )}
          <BoutonPrincipal onClick={() => aller(serieTerminee(film, app))} style="flex: 1.6">
            <Icone nom="check" taille={22} couleur="#FFFFFF" epaisseur={3} />
            Série terminée
          </BoutonPrincipal>
        </div>
      }
    >
      {haut}
      <ZoneDessin id={x.item.illustration} souple />
      <div class="defile" style="gap: 16px; flex: 0 1 auto">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 12px; flex-shrink: 0">
          <h1 style="flex: 1 1 150px; font-size: 24px; line-height: 1.1; min-width: 0; overflow-wrap: break-word">{nomExo(x)}</h1>
          {peutRemplacer(film, k) && (
            <button
              onClick={ouvrirRemplacement}
              style="height: 44px; padding: 0 12px; border: none; border-radius: 22px; background: #F3F1EE; color: #2D3436; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 6px; flex-shrink: 0; margin-left: auto"
            >
              <Icone nom="remplacer" taille={16} epaisseur={2.4} />
              Remplacer
            </button>
          )}
          <button
            aria-label="Plus d'infos sur l'exercice"
            onClick={() => setInfos(true)}
            style={`width: 44px; height: 44px; border-radius: 22px; border: 2px solid #8CC9A3; background: #FFFFFF; color: #1D5488; font-family: Fredoka, sans-serif; font-size: 20px; font-weight: 700; flex-shrink: 0; padding: 0; ${peutRemplacer(film, k) ? '' : 'margin-left: auto'}`}
          >
            i
          </button>
        </div>
        <Tuiles
          charge={charge(s.charge)}
          titreReps={
            chrono
              ? ex.cote === 'cote'
                ? 'Par côté'
                : 'Durée'
              : ex.cote === 'jambe'
                ? 'Par jambe'
                : ex.cote === 'bras'
                  ? 'Par bras'
                  : ex.cote === 'cote'
                    ? 'Par côté'
                    : 'Reps'
          }
          reps={valeurCible(x.item.exo, s.cible)}
          titreSerie="Série"
          serie={texteSerie(film, k)}
        />
        {s.echauffement && (
          <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Série test, légère : elle n'est pas comptée.</span>
        )}
        {x.item.tempoLent && <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Descente lente : 3 secondes.</span>}
        {derniere && x.dropset && (
          <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Dernière série : dropset juste après.</span>
        )}
        <Consignes liste={consignes(x.item.illustration)} />
        {disque && <LienDiscret onClick={() => corriger(jeNaiPasCeDisque(app, film.date))}>Je n'ai pas ce disque</LienDiscret>}
        {elastiquePlusFinPropose(app, film, k) && (
          <LienDiscret onClick={() => corriger(jeNaiPasPlusFin(app, true, film.date))}>Je n'ai pas d'élastique plus fin</LienDiscret>
        )}
      </div>
      {infos && <FeuilleInfos x={x} reserve={film.preparee.seance.reserve} onFermer={() => setInfos(false)} />}
      {remplacer && <FeuilleRemplacer film={film} k={k} aller={aller} onFermer={() => setRemplacer(false)} />}
    </EtapeChronometree>
  );
}

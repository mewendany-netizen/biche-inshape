/** La séance : le petit film, étape par étape (maquettes Seance, SeanceTest, Repos, Chrono, ChangeCote, Fin, AvisExos, FinMuscles). */
import { useEffect, useState } from 'preact/hooks';
import { biche, jeNaiPasCeDisque, jeNaiPasPlusFin, ouvrirRemplacer, proposerPasDisponible, type MotifRemplacement } from '../../moteur/actions';
import type { ExoPrepare } from '../../moteur/app';
import { exercice } from '../../moteur/bibliotheque';
import type { Charge } from '../../moteur/charges';
import { texteCharge } from '../../moteur/textesCharges';
import { preparerItem } from '../../moteur/app';
import { type Avis, type Reponse, type Ressenti, serieCourante } from '../../moteur/progression';
import { ChangeCote, Chrono, CompteARebours, EcranRepos } from '../chrono';
import {
  BoutonPrincipal,
  BoutonRond,
  BoutonSecondaire,
  CARTE,
  CARTE_LEGERE,
  Etoile,
  Feuille,
  Icone,
  LienDiscret,
  Puce,
  Surtitre,
} from '../composants';
import { useCtx } from '../contexte';
import { useEcranAllume } from '../ecranAllume';
import { minSec } from '../dates';
import { lundiDe } from '../../moteur/rythme';
import {
  type Etape,
  type Film,
  arreter,
  commence,
  cycleDe,
  demanderGene,
  dropsetFait,
  enregistrer,
  estFinisher,
  etapeSuivante,
  etapesEchauffement,
  exosFaits,
  fini,
  passerFinisher,
  peutRemplacer,
  remplacerDansFilm,
  repondre,
  serieTerminee,
  seriesFaites,
} from '../../moteur/film';
import { Biche, Dessin, Silhouettes, ZoneDessin, consignes } from '../images';
import { NOM_MUSCLE, couleursDuJour, musclesTravailles, texteCible, texteDureeReelle, valeurCible } from '../logique';
import { detail } from '../donnees/details';

export interface PropsSeance {
  film: Film;
  setFilm: (f: Film | null) => void;
}

// ---------------------------------------------------------------------------------------------------------
// Morceaux

function Progression(p: { film: Film; onQuitter: () => void }) {
  const f = p.film;
  const e = f.etape;
  let total: number;
  let fait: number;
  let courant: number;
  if (e.t === 'echauffement') {
    total = etapesEchauffement(f.preparee.seance).length;
    fait = e.i;
    courant = e.i;
  } else {
    total = f.preparee.exos.length;
    fait = f.preparee.exos.filter((_, k) => fini(f, k)).length;
    courant = 'exo' in e ? e.exo : fait;
  }
  return (
    <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0">
      <BoutonRond label="Quitter la séance" icone="croix" onClick={p.onQuitter} />
      <div style="flex: 1; display: flex; gap: 4px" aria-hidden="true">
        {Array.from({ length: total }, (_, k) => {
          const c = e.t === 'echauffement' ? (k < fait ? '#2A72B5' : k === courant ? '#8CC9A3' : '#E6E1DA') : fini(f, k) ? '#2A72B5' : k === courant ? '#8CC9A3' : '#E6E1DA';
          return <span key={k} style={`flex: 1; height: 8px; border-radius: 4px; background: ${c}`} />;
        })}
      </div>
      <span style="font-size: 14px; font-weight: 800; color: #4F5659">
        {e.t === 'echauffement' ? `${e.i + 1}/${total}` : `${Math.min(total, courant + 1)}/${total}`}
      </span>
    </div>
  );
}

function Tuile(p: { titre: string; valeur: string; jaune?: boolean; large?: boolean }) {
  const long = p.valeur.length > 9;
  return (
    <div
      style={`${p.jaune ? 'background: #FCE7A8' : 'background: #FFFFFF; box-shadow: 0 3px 10px rgba(45,52,54,.06)'}; border-radius: 20px; padding: 12px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-width: 0; ${p.large ? 'grid-column: 1 / -1' : ''}`}
    >
      <span style={`font-size: 12px; font-weight: 800; color: ${p.jaune ? '#6B4E00' : '#6A7175'}; text-transform: uppercase; letter-spacing: .05em; white-space: nowrap`}>{p.titre}</span>
      <span style={`font-family: Fredoka, sans-serif; font-size: ${long ? 18 : 24}px; font-weight: 600; text-align: center; line-height: 1.15`}>{p.valeur}</span>
    </div>
  );
}

/** Charge, répétitions et série : 3 tuiles ; une charge très longue prend toute la largeur. */
function Tuiles(p: { charge: string; titreReps: string; reps: string; titreSerie: string; serie: string }) {
  const large = p.charge.length > 16;
  return (
    <div style={`display: grid; grid-template-columns: repeat(${large ? 2 : 3}, minmax(0, 1fr)); gap: 10px; flex-shrink: 0`}>
      <Tuile titre="Charge" valeur={p.charge} large={large} />
      <Tuile titre={p.titreReps} valeur={p.reps} />
      <Tuile titre={p.titreSerie} valeur={p.serie} jaune />
    </div>
  );
}

function Consignes(p: { liste: string[] }) {
  const puces = ['#2A72B5', '#9CC3E2', '#F7D46A'];
  return (
    <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; flex-shrink: 0">
      {p.liste.slice(0, 3).map((c, k) => (
        <li key={k} style={`display: flex; align-items: center; gap: 10px; font-size: ${k === 0 ? 17 : 16}px; font-weight: ${k === 0 ? 800 : 700}; ${k === 0 ? 'color: #1D5488' : ''}`}>
          <span style={`width: 10px; height: 10px; border-radius: 5px; background: ${puces[k]}; flex-shrink: 0`} />
          {c}
        </li>
      ))}
    </ul>
  );
}

function nomExo(x: ExoPrepare): string {
  return exercice(x.item.exo).nom + (x.item.leste ? ' lesté' : '');
}

/** « 2/3 ». En séance test, la série 1 à vide n'est pas comptée : elle s'affiche « À vide ». `faite` : la série qui vient d'être faite. */
function texteSerie(f: Film, k: number, faite = false): string {
  const d = f.deroulements[k];
  if (!d) return '';
  const vide = d.calibrage && d.series[0]?.echauffement === true ? 1 : 0;
  const n = d.reponses.length + (faite ? 0 : 1) - vide;
  if (n <= 0) return 'À vide';
  return `${Math.min(d.total - vide, n)}/${d.total - vide}`;
}

/** Ce qui vient ensuite (écran de repos). */
function ensuite(f: Film, e: Etape, charge: (c: Charge) => string): { titre: string; detail: string } {
  if (e.t === 'serie' || e.t === 'approche' || e.t === 'finisher') {
    const x = f.preparee.exos[e.exo];
    const d = f.deroulements[e.exo];
    if (!x || !d) return { titre: '', detail: '' };
    if (e.t === 'finisher') return { titre: 'Dernier effort !', detail: '≈ 7 min' };
    if (e.t === 'approche') return { titre: `${nomExo(x)} · approche`, detail: `6 reps · ${charge(x.approche[e.i] as Charge)}` };
    const s = serieCourante(d);
    return { titre: `${nomExo(x)} · série ${texteSerie(f, e.exo)}`, detail: s ? `${texteCible(x.item.exo, s.cible)} · ${charge(s.charge)}` : '' };
  }
  if (e.t === 'essai-traction') return { titre: 'Essai bonus', detail: '1 traction sans aide' };
  return { titre: 'Fin de la séance', detail: 'Bravo, tu y es presque !' };
}

// ---------------------------------------------------------------------------------------------------------
// L'écran

export function EcranSeance({ film, setFilm }: PropsSeance) {
  useEcranAllume();
  const { app, maj, remplacerPar } = useCtx();
  const [quitter, setQuitter] = useState(false);
  const [infos, setInfos] = useState(false);
  const [remplacer, setRemplacer] = useState<null | { exo: number; impossible: boolean }>(null);
  const e = film.etape;
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const aller = (f: Film) => setFilm(f);

  const onQuitter = () => setQuitter(true);
  const haut = <Progression film={film} onQuitter={onQuitter} />;

  const feuilleQuitter = quitter && (
    <Feuille label="Arrêter la séance" onFermer={() => setQuitter(false)}>
      <h2 style="font-size: 24px">Arrêter la séance ?</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        {seriesFaites(film) > 0 ? 'Ce qui est fait est gardé. Le reste est passé, sans rattrapage.' : "Rien n'a encore été fait : la séance n'est pas comptée."}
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

  // ----- Échauffement
  if (e.t === 'echauffement') {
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

  // ----- Repos
  if (e.t === 'repos') {
    return (
      <EcranRepos
        key={JSON.stringify(e.apres) + film.deroulements.map((d) => d.reponses.length).join()}
        duree={e.duree}
        ensuite={ensuite(film, e.apres, charge)}
        onFin={() => aller(etapeSuivante(film))}
        repere={{ fin: e.fin, reste: e.reste }}
        onRepere={(r) => aller({ ...film, etape: { ...e, fin: r.fin, reste: r.reste } })}
      />
    );
  }

  // ----- Écran « Dernier effort ! 7 min » (finisher bras)
  if (e.t === 'finisher') {
    return (
      <div class="ecran" style="gap: 14px">
        {haut}
        <Etoile haut={140} gauche={40} taille={18} couleur="#F7D46A" />
        <Etoile haut={300} droite={40} taille={12} couleur="#8CC9A3" />
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center">
          <div style="width: 150px; height: 150px; border-radius: 75px; background: #FCE7A8; display: flex; align-items: center; justify-content: center">
            <Icone nom="haltere" taille={80} couleur="#6B4E00" />
          </div>
          <h1 style="font-size: 36px">Dernier effort !</h1>
          <span style="font-family: Fredoka, sans-serif; font-size: 28px; font-weight: 600; color: #2A72B5">7 min</span>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">Finisher bras, 2 répétitions en réserve.</span>
        </div>
        <div style="display: flex; gap: 12px">
          <BoutonSecondaire onClick={() => aller(passerFinisher(film))} style="flex: 1">
            Passer
          </BoutonSecondaire>
          <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="flex: 1.4">
            C'est parti
          </BoutonPrincipal>
        </div>
        {feuilleQuitter}
      </div>
    );
  }

  // ----- Série d'approche
  if (e.t === 'approche') {
    const x = film.preparee.exos[e.exo];
    if (!x) return null;
    return (
      <div class="ecran" style="gap: 16px">
        {haut}
        <ZoneDessin id={x.item.illustration} souple />
        <div class="defile" style="gap: 16px; flex: 0 1 auto">
          <h1 style="font-size: 24px; line-height: 1.1">{nomExo(x)}</h1>
          <Tuiles charge={charge(x.approche[e.i] as Charge)} titreReps="Reps" reps="6" titreSerie="Approche" serie={`${e.i + 1}/${x.approche.length}`} />
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">Série d'approche, non comptée : pour préparer la charge de travail.</span>
        </div>
        <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="margin-top: auto">
          <Icone nom="check" taille={22} couleur="#FFFFFF" epaisseur={3} />
          Fait
        </BoutonPrincipal>
        {feuilleQuitter}
      </div>
    );
  }

  // ----- Série
  if (e.t === 'serie') {
    const k = e.exo;
    const x = film.preparee.exos[k];
    const d = film.deroulements[k];
    const s = d ? serieCourante(d) : null;
    if (!x || !d || !s) return null;
    const ex = exercice(x.item.exo);
    const chrono = ex.unite === 'secondes';
    const derniere = d.reponses.length + 1 === d.total;
    const disque = (s.charge.type === 'barre' || s.charge.type === 'disques') && s.charge.parCote > 0 && !commence(film, k);
    const ouvrirR = () => {
      maj((a) => ouvrirRemplacer(a, x.item.exo));
      setRemplacer({ exo: k, impossible: false });
    };
    const choisir = (motif: MotifRemplacement) => {
      const r = remplacerDansFilm(app, film, k, motif);
      if (!r) {
        setRemplacer({ exo: k, impossible: true });
        return;
      }
      maj(() => r.app);
      setRemplacer(null);
      aller(r.film);
    };
    // « Je n'ai pas plus fin » : seulement le jour où l'app propose un élastique plus fin que la dernière fois.
    const avant = [...app.journal].reverse().flatMap((j) => j.exos).find((y) => y.exo === 'tractions-elastique' && y.series.length > 0)?.series[0]?.charge;
    const elastique = x.item.exo === 'tractions-elastique' && s.charge.type === 'elastique' && avant?.type === 'elastique' && s.charge.niveau > avant.niveau && !commence(film, k);
    const pasDeDisque = () => repreparer(jeNaiPasCeDisque(app, film.date));
    const pasPlusFin = () => repreparer(jeNaiPasPlusFin(app, true, film.date));
    const repreparer = (a2: typeof app) => {
      maj(() => a2);
      const bloc = film.preparee.seance.blocs.find((b) => b.emplacement === x.emplacement);
      if (!bloc) return;
      const nouveau = preparerItem(a2, x.item, bloc, x.paire, film.preparee.seance.allegee, film.preparee.semaine, film.date);
      aller({
        ...film,
        preparee: { ...film.preparee, exos: film.preparee.exos.map((y, j) => (j === k ? nouveau : y)) },
        deroulements: film.deroulements.map((y, j) => (j === k ? nouveau.deroulement : y)),
      });
    };
    return (
      <EtapeChronometree
        key={`serie-${k}-${d.reponses.length}`}
        haut={haut}
        chrono={chrono ? s.cible : null}
        titre={ex.unite === 'secondes' && ex.cote === 'cote' ? 'Côté droit' : nomExo(x)}
        surtitre={`${nomExo(x)} · série ${texteSerie(film, k)}`}
        cote={ex.cote === 'cote'}
        onFini={() => aller(serieTerminee(film, app))}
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
              onClick={ouvrirR}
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
          titreReps={chrono ? (ex.cote === 'cote' ? 'Par côté' : 'Durée') : ex.cote === 'jambe' ? 'Par jambe' : ex.cote === 'bras' ? 'Par bras' : ex.cote === 'cote' ? 'Par côté' : 'Reps'}
          reps={valeurCible(x.item.exo, s.cible)}
          titreSerie="Série"
          serie={texteSerie(film, k)}
        />
        {s.echauffement && <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Séance test · une série à vide pour chauffer, non comptée.</span>}
        {x.item.tempoLent && <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Descente lente : 3 secondes.</span>}
        {derniere && x.dropset && <span style="font-size: 15px; font-weight: 800; color: #2F6E9E">Dernière série : dropset juste après.</span>}
        <Consignes liste={consignes(x.item.illustration)} />
        {disque && <LienDiscret onClick={pasDeDisque}>Je n'ai pas ce disque</LienDiscret>}
        {elastique && <LienDiscret onClick={pasPlusFin}>Je n'ai pas d'élastique plus fin</LienDiscret>}
        </div>
        {infos && <FeuilleInfos x={x} reserve={film.preparee.seance.reserve} onFermer={() => setInfos(false)} />}
        {remplacer && (
          <Feuille label="Remplacer" onFermer={() => setRemplacer(null)}>
            <h2 style="font-size: 24px">Remplacer {nomExo(x)}</h2>
            {remplacer.impossible ? (
              <>
                <span style="font-size: 16px; font-weight: 700; color: #4F5659">Aucun exercice ne peut le remplacer aujourd'hui. Tu peux le passer.</span>
                <BoutonPrincipal
                  onClick={() => {
                    setRemplacer(null);
                    const g = { ...film, passes: film.passes.map((p, j) => p || j === k) };
                    aller({ ...g, etape: g.preparee.exos.every((_, j) => fini(g, j)) ? { t: 'fin' } : etapeApresPasse(g, k) });
                  }}
                >
                  Passer cet exercice
                </BoutonPrincipal>
              </>
            ) : (
              <>
                <span style="font-size: 16px; font-weight: 700; color: #4F5659">L'app propose un exercice qui vise les mêmes muscles, avec les mêmes séries.</span>
                <BoutonSecondaire onClick={() => choisir('prise')}>La machine est prise</BoutonSecondaire>
                <BoutonSecondaire onClick={() => choisir('douleur')}>J'ai mal</BoutonSecondaire>
                {proposerPasDisponible(app, x.item.exo) && <BoutonSecondaire onClick={() => choisir('absent')}>Pas disponible dans ma salle</BoutonSecondaire>}
              </>
            )}
          </Feuille>
        )}
      </EtapeChronometree>
    );
  }

  // ----- Question de la séance test
  if (e.t === 'question') {
    const x = film.preparee.exos[e.exo];
    const d = film.deroulements[e.exo];
    const s = d ? serieCourante(d) : null;
    if (!x || !d || !s) return null;
    const choix: { r: Reponse; badge: string; fond: string; c: string; titre: string; sous: string }[] = [
      { r: '5+', badge: '5+', fond: '#E5F4E4', c: '#2E6B2A', titre: '5 ou plus', sous: "C'était léger" },
      { r: '2-4', badge: '2-4', fond: '#FFF1C9', c: '#6B4E00', titre: '2 à 4', sous: "Pile ce qu'il faut" },
      { r: '0-1', badge: '0-1', fond: '#E2F1E6', c: '#2E6B45', titre: '0 ou 1', sous: "C'était dur" },
    ];
    const test = d.calibrage;
    return (
      <div class="ecran" style="gap: 14px">
        {haut}
        <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px">
          <Surtitre couleur="#2F6E9E">{test ? `Séance test · ${nomExo(x)}` : nomExo(x)}</Surtitre>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            {texteSerie(film, e.exo) === 'À vide' ? 'Série à vide finie' : `Série ${texteSerie(film, e.exo)} finie`} · {charge(s.charge)} · {texteCible(x.item.exo, s.cible)}
          </span>
        </div>
        <div style="background: #DCEEFB; border-radius: 28px; padding: 22px 20px; display: flex; flex-direction: column; gap: 6px">
          <h1 style="font-size: 28px; line-height: 1.2; color: #24364A">Tu aurais pu en faire combien de plus ?</h1>
          <span style="font-size: 15px; font-weight: 700; color: #3D5A73">Réponds au feeling. Pas de mauvaise réponse.</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px">
          {choix.map((c) => (
            <button
              key={c.r}
              onClick={() => aller(repondre(film, app, c.r))}
              style="min-height: 76px; border: none; border-radius: 24px; background: #FFFFFF; box-shadow: 0 4px 14px rgba(45,52,54,.08); display: flex; align-items: center; gap: 14px; padding: 0 20px; text-align: left"
            >
              <span style={`width: 48px; height: 48px; border-radius: 24px; background: ${c.fond}; color: ${c.c}; font-family: Fredoka, sans-serif; font-size: 20px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0`}>{c.badge}</span>
              <span style="display: flex; flex-direction: column; gap: 2px">
                <span style="font-size: 18px; font-weight: 800; color: #2D3436">{c.titre}</span>
                <span style="font-size: 14px; font-weight: 700; color: #4F5659">{c.sous}</span>
              </span>
            </button>
          ))}
        </div>
        <span style="margin-top: auto; text-align: center; font-size: 14px; font-weight: 700; color: #4F5659">L'app ajuste la charge de la série suivante.</span>
        {feuilleQuitter}
      </div>
    );
  }

  // ----- Dropset
  if (e.t === 'dropset') {
    const x = film.preparee.exos[e.exo];
    if (!x || !x.dropset) return null;
    return (
      <div class="ecran" style="gap: 16px">
        {haut}
        <ZoneDessin id={x.item.illustration} souple />
        <Surtitre couleur="#2F6E9E">{nomExo(x)} · dropset</Surtitre>
        <h1 style="font-size: 28px">Sans pause : baisse la charge</h1>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
          <Tuile titre="Charge" valeur={charge(x.dropset)} jaune />
        </div>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Continue jusqu'à 0 ou 1 répétition en réserve. Une seule fois.</span>
        <BoutonPrincipal onClick={() => aller(dropsetFait(film))} style="margin-top: auto">
          <Icone nom="check" taille={22} couleur="#FFFFFF" epaisseur={3} />
          Terminé
        </BoutonPrincipal>
        {feuilleQuitter}
      </div>
    );
  }

  // ----- Essai de traction sans aide (cycle 2)
  if (e.t === 'essai-traction') {
    return (
      <div class="ecran" style="gap: 16px">
        {haut}
        <ZoneDessin id="tractions-elastique" />
        <Surtitre couleur="#2F6E9E">Essai bonus</Surtitre>
        <h1 style="font-size: 28px">1 traction sans aide ?</h1>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Juste pour voir, sans élastique. Rien à noter.</span>
        <BoutonPrincipal onClick={() => aller(etapeSuivante(film))} style="margin-top: auto">
          Continuer
        </BoutonPrincipal>
        {feuilleQuitter}
      </div>
    );
  }

  if (e.t === 'fin') return <EcranFin film={film} setFilm={setFilm} />;
  if (e.t === 'avis') return <EcranAvis film={film} setFilm={setFilm} />;
  if (e.t === 'gene') return <EcranGene film={film} setFilm={setFilm} />;
  return <EcranMuscles film={film} setFilm={setFilm} />;
}

/** Après un exercice passé sans remplaçant : l'exercice suivant. */
function etapeApresPasse(f: Film, k: number): Etape {
  const j = f.preparee.exos.findIndex((_, i) => i > k && !fini(f, i));
  const i = j >= 0 ? j : f.preparee.exos.findIndex((_, i2) => !fini(f, i2));
  if (i < 0) return { t: 'fin' };
  return { t: 'serie', exo: i };
}

/**
 * Étape avec ou sans chrono. Sans chrono : l'écran et son bouton. Avec chrono : l'écran et « Lancer le chrono »,
 * puis « Prête ? 3, 2, 1 », le chrono (côté droit, « Change de côté » 5 s, côté gauche), et la suite toute seule.
 */
function EtapeChronometree(p: {
  haut: preact.ComponentChildren;
  chrono: number | null;
  titre: string;
  surtitre: string;
  cote: boolean;
  onFini: () => void;
  boutonFin?: preact.ComponentChildren;
  /** Question « Arrêter la séance ? » : elle s'ouvre aussi pendant le chrono. */
  feuilleQuitter: preact.ComponentChildren;
  children: preact.ComponentChildren;
}) {
  const [phase, setPhase] = useState<'pret' | 'compte' | 'droit' | 'change' | 'gauche'>('pret');
  const enTete = (titre: string) => (
    <>
      {p.haut}
      <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; margin-top: 8px; text-align: center">
        <Surtitre>{p.surtitre}</Surtitre>
        <h1 style="font-size: 28px">{titre}</h1>
      </div>
    </>
  );
  if (p.chrono === null) {
    return (
      <div class="ecran" style="gap: 16px">
        {p.children}
        {p.boutonFin ?? (
          <BoutonPrincipal onClick={p.onFini} style="margin-top: auto">
            Suivant
            <Icone nom="passer" taille={20} couleur="#FFFFFF" epaisseur={3} />
          </BoutonPrincipal>
        )}
        {p.feuilleQuitter}
      </div>
    );
  }
  const duree = p.chrono;
  if (phase === 'pret') {
    return (
      <div class="ecran" style="gap: 16px">
        {p.children}
        <BoutonPrincipal onClick={() => setPhase('compte')} style="margin-top: auto">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M7 4l13 8-13 8z" /></svg>
          Lancer le chrono · {duree >= 60 ? minSec(duree) : `${duree} s`}
        </BoutonPrincipal>
        {p.feuilleQuitter}
      </div>
    );
  }
  return (
    <div class="ecran" style="gap: 14px">
      {phase === 'compte' && <CompteARebours haut={enTete(p.cote ? 'Côté droit' : p.titre)} onFin={() => setPhase('droit')} />}
      {phase === 'droit' && <Chrono duree={duree} haut={enTete(p.cote ? 'Côté droit' : p.titre)} ensuite={p.cote ? 'change de côté' : null} onFin={() => (p.cote ? setPhase('change') : p.onFini())} />}
      {phase === 'change' && <ChangeCote haut={p.haut} onFin={() => setPhase('gauche')} />}
      {phase === 'gauche' && <Chrono duree={duree} haut={enTete('Côté gauche')} ensuite={null} onFin={p.onFini} />}
      {p.feuilleQuitter}
    </div>
  );
}

/** Le bouton « i » : la fiche complète de l'exercice, sans quitter la séance. */
function FeuilleInfos(p: { x: ExoPrepare; reserve: string; onFermer: () => void }) {
  const ex = exercice(p.x.item.exo);
  const fourchette = ex.unite === 'secondes' ? `${ex.bas} à ${ex.haut} s` : `${ex.bas} à ${ex.haut} répétitions`;
  return (
    <Feuille label={`Infos : ${ex.nom}`} onFermer={p.onFermer}>
      <h2 style="font-size: 24px">{ex.nom}</h2>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        <div style="background: #DCEEFB; border-radius: 20px; height: 120px">
          <Dessin id={p.x.item.illustration} pose={0} mini label="Position de départ" />
        </div>
        <div style="background: #DCEEFB; border-radius: 20px; height: 120px">
          <Dessin id={p.x.item.illustration} pose={1} mini label="Position d'arrivée" />
        </div>
      </div>
      <Consignes liste={consignes(p.x.item.illustration)} />
      <p style="margin: 0; font-size: 16px; font-weight: 700; line-height: 1.45; color: #2D3436">{detail(ex.id)}</p>
      <ul style="margin: 0; padding-left: 20px; font-size: 15px; font-weight: 700; line-height: 1.5; color: #4F5659">
        <li>
          {p.x.item.series} séries de {fourchette}
          {ex.cote === 'jambe' ? ' par jambe' : ex.cote === 'bras' ? ' par bras' : ex.cote === 'cote' ? ' par côté' : ''}.
        </li>
        <li>Repos : {minSec(p.x.repos)}.</li>
        <li>Garde {p.reserve} répétition{p.reserve === '1' ? '' : 's'} en réserve.</li>
        {p.x.item.tempoLent && <li>Tempo lent : descente en 3 secondes.</li>}
        <li>Souffle pendant l'effort.</li>
        <li>Douleur articulaire : arrête et appuie sur « Remplacer ».</li>
      </ul>
      <BoutonPrincipal onClick={p.onFermer}>Compris</BoutonPrincipal>
    </Feuille>
  );
}

// ---------------------------------------------------------------------------------------------------------
// Fin, avis, gêne, muscles

function EcranFin({ film, setFilm }: PropsSeance) {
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
      <svg aria-hidden="true" width="390" height="260" viewBox="0 0 390 260" style="position: absolute; top: 0; left: 0; pointer-events: none">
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
                <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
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

function EcranAvis({ film, setFilm }: PropsSeance) {
  const { maj } = useCtx();
  const [avis, setAvis] = useState<Avis[]>(film.avis);
  const faits = exosFaits(film);
  const cycle2 = cycleDe(film) === 2;
  const complet = faits.every((k) => avis[k] !== null);
  const valider = (a: Avis[]) => {
    const f = { ...film, avis: a };
    if (demanderGene(f)) setFilm({ ...f, etape: { t: 'gene' } });
    else {
      maj((app) => enregistrer(app, f));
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
        {cycle2 ? "Une réponse par exo. L'app s'en sert pour la séance suivante." : "Facultatif en cycle 1. L'app s'en sert pour la séance suivante."}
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

function EcranGene({ film, setFilm }: PropsSeance) {
  const { maj } = useCtx();
  const [oui, setOui] = useState(false);
  const finir = (gene: boolean) => {
    const f = { ...film, gene };
    maj((app) => enregistrer(app, f));
    setFilm({ ...f, enregistre: true, etape: { t: 'muscles' } });
  };
  return (
    <div class="ecran" style="gap: 16px">
      <Surtitre couleur="#2F6E9E">Planche</Surtitre>
      <h1 style="font-size: 28px; line-height: 1.2">Pendant la planche, une gêne au bas-ventre ?</h1>
      {oui ? (
        <>
          <div style="background: #DCEEFB; border-radius: 24px; padding: 16px 18px; font-size: 16px; font-weight: 700; line-height: 1.4; color: #24364A">
            Parles-en à un médecin ou à un kiné. En attendant, l'app garde des exos d'abdos sans pression sur le bas-ventre.
          </div>
          <BoutonPrincipal onClick={() => finir(true)} style="margin-top: auto">
            Compris
          </BoutonPrincipal>
        </>
      ) : (
        <div style="margin-top: auto; display: flex; gap: 12px">
          <BoutonSecondaire onClick={() => setOui(true)} style="flex: 1">
            Oui
          </BoutonSecondaire>
          <BoutonPrincipal onClick={() => finir(false)} style="flex: 1.4">
            Non, aucune
          </BoutonPrincipal>
        </div>
      )}
    </div>
  );
}

function EcranMuscles({ film, setFilm }: PropsSeance) {
  const { remplacerPar } = useCtx();
  const muscles = musclesTravailles(exosFaits(film).map((k) => (film.preparee.exos[k] as ExoPrepare).item.exo));
  const couleurs = couleursDuJour(muscles);
  const face = muscles.filter((m) => ['epaules', 'pecs', 'biceps', 'abdos', 'quadriceps'].includes(m));
  const dos = muscles.filter((m) => ['fessiers', 'dos', 'triceps', 'arriereEpaule', 'ischios'].includes(m));
  const label = (vue: string, ms: string[]) => `${vue} : ${ms.length ? `${ms.map((m) => NOM_MUSCLE[m as keyof typeof NOM_MUSCLE].toLowerCase()).join(', ')} travaillés aujourd'hui` : 'aucun muscle travaillé'}`;
  return (
    <div class="ecran" style="gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 2px">
        <Surtitre>Séance finie · {film.preparee.seance.nom}</Surtitre>
        <h1 style="font-size: 26px">Muscles travaillés aujourd'hui</h1>
      </div>
      <div style={`${CARTE_LEGERE}; padding: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); justify-items: center; flex-shrink: 1; min-height: 0`}>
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

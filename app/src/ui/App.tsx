import { useEffect, useState } from 'preact/hooks';
import { commencerEssai, essaiFini, reglagesDeLEssai } from '../moteur/essai';
import { type EtatApp, nouvelleApp } from '../moteur/etat';
import { type Film, nouveauFilm } from '../moteur/film';
import { type Focus, seanceDuJour } from '../moteur/focus';
import { avertissementDuJour } from '../moteur/plan';
import { departParDefaut } from '../moteur/rythme';
import type { Seance } from '../moteur/seances';
import { semaineReelle } from '../moteur/semaine';
import { ajouterSouci } from '../stockage/soucis';
import { ecrireMemo, lireMemo } from '../stockage/souvenirs';
import { BoutonSouci } from './BoutonSouci';
import { type Contexte, Ctx, type Ecran } from './contexte';
import { Accueil } from './ecrans/accueil/Accueil';
import { BicheEcran } from './ecrans/BicheEcran';
import { Bilan } from './ecrans/Bilan';
import { Calendrier } from './ecrans/calendrier/Calendrier';
import { Corps } from './ecrans/Corps';
import { EnPlus } from './ecrans/EnPlus';
import { Exercices } from './ecrans/Exercices';
import { FicheExo } from './ecrans/FicheExo';
import { FinEssai } from './ecrans/FinEssai';
import { FocusDuJour } from './ecrans/FocusDuJour';
import { Note } from './ecrans/Note';
import { Notes } from './ecrans/Notes';
import { Oups } from './ecrans/Oups';
import { MesHalteres } from './ecrans/reglages/MesHalteres';
import { MonMateriel } from './ecrans/reglages/MonMateriel';
import { Reglages } from './ecrans/reglages/Reglages';
import { EcranSeance } from './ecrans/seance/EcranSeance';
import { SeancePassee } from './ecrans/calendrier/SeancePassee';
import { SeancePrevue } from './ecrans/calendrier/SeancePrevue';
import { useAujourdhui } from './useAujourdhui';
import { useDonnees } from './useDonnees';

/** L'app : navigation entre les écrans, et ce que chaque écran peut faire (contexte). */
export function App() {
  const aujourdhui = useAujourdhui();
  const [pile, setPile] = useState<Ecran[]>([{ nom: 'accueil' }]);
  const [focus, setFocus] = useState<Focus | null>(lireMemo().focus);

  const donnees = useDonnees(aujourdhui, () => setPile([{ nom: 'accueil' }, { nom: 'seance' }]));
  const { reel, essai, reelRef, essaiRef, film, soucis, ecrireReel, ecrireEssai, ecrireSoucis, changerFilm } = donnees;

  // Retour en haut à chaque changement d'écran
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pile]);

  if (donnees.erreur) return <Oups message={donnees.erreur} onImporter={donnees.reparer} />;
  if (!reel) return <div class="ecran" aria-busy="true" />;

  const app = essai ?? reel;
  /** Remplace toutes les données : l'essai, la séance en cours et les petits souvenirs de l'interface s'en vont aussi. */
  const toutRemplacer = (n: EtatApp) => {
    ecrireReel(n);
    ecrireEssai(null);
    changerFilm(null);
    setFocus(null);
    ecrireMemo({ legereRefusee: null, rappelVu: null, focus: null });
  };
  const avantDepart = aujourdhui < app.depart;
  const ctx: Contexte = {
    app,
    aujourdhui,
    jourProgramme: avantDepart ? app.depart : aujourdhui,
    avantDepart,
    maj: (f) => (essaiRef.current ? ecrireEssai(f(essaiRef.current)) : ecrireReel(f(reelRef.current as EtatApp))),
    aller: (e) => setPile((p) => [...p, e]),
    remplacerPar: (e) => setPile((p) => (e.nom === 'accueil' ? [e] : [...p.slice(0, -1), e])),
    retour: () => setPile((p) => (p.length > 1 ? p.slice(0, -1) : p)),
    demarrer: (s: Seance, enPlus = false) => {
      const a = (essaiRef.current ?? reelRef.current) as EtatApp;
      const semaine = semaineReelle(a, aujourdhui).semaineProgramme;
      const avecFocus = enPlus ? s : seanceDuJour(a, s, focus, aujourdhui);
      const avert = enPlus ? null : avertissementDuJour(a, avecFocus, aujourdhui);
      changerFilm(nouveauFilm(a, avecFocus, semaine, aujourdhui, Date.now(), { enPlus, avertissement: avert }));
      setPile((p) => [...p, { nom: 'seance' }]);
    },
    focus,
    choisirFocus: (f) => {
      setFocus(f);
      ecrireMemo({ ...lireMemo(), focus: f });
    },
    essai: essai !== null,
    reel,
    majReel: (f) => ecrireReel(f(reelRef.current as EtatApp)),
    commencerEssai: () => {
      ecrireEssai(commencerEssai(reelRef.current as EtatApp, aujourdhui));
      setPile([{ nom: 'accueil' }]);
    },
    terminerEssai: () => {
      const vrai = reelRef.current as EtatApp;
      toutRemplacer(essaiRef.current ? reglagesDeLEssai(vrai, essaiRef.current) : vrai);
      setPile([{ nom: 'accueil' }]);
    },
    soucis,
    viderSoucis: () => ecrireSoucis([]),
    importerCopie: toutRemplacer,
    toutEffacer: () => {
      toutRemplacer(nouvelleApp(departParDefaut(aujourdhui)));
      ecrireSoucis([]);
      setPile([{ nom: 'accueil' }]);
    },
  };

  const ecran = pile[pile.length - 1] as Ecran;
  const finEssai = essai !== null && essaiFini(reel, aujourdhui);
  return (
    <Ctx.Provider value={ctx}>
      {finEssai ? <FinEssai /> : rendre(ecran, film, changerFilm)}
      {essai && !finEssai && (
        <BoutonSouci
          ecran={ecran.nom}
          details={() => ({
            semaine: String(semaineReelle(essai, aujourdhui).semaineProgramme),
            etape: film && ecran.nom === 'seance' ? JSON.stringify(film.etape) : '',
            ecran: `${innerWidth} × ${innerHeight}`,
            navigateur: navigator.userAgent,
          })}
          onGarder={(s) => ecrireSoucis(ajouterSouci(soucis, { ...s, date: aujourdhui }))}
        />
      )}
      {donnees.sauvegardeKo && (
        <div
          role="alert"
          style="position: fixed; left: 12px; right: 12px; bottom: calc(90px + env(safe-area-inset-bottom)); background: #B3261E; color: #FFFFFF; border-radius: 16px; padding: 10px 14px; font-size: 14px; font-weight: 800; z-index: 30"
        >
          La sauvegarde n'a pas marché. Exporte une copie dans les Réglages.
        </div>
      )}
    </Ctx.Provider>
  );
}

function rendre(e: Ecran, film: Film | null, setFilm: (f: Film | null) => void) {
  switch (e.nom) {
    case 'accueil':
      return <Accueil />;
    case 'seance':
      return film ? <EcranSeance film={film} setFilm={setFilm} /> : <Accueil />;
    case 'corps':
      return <Corps />;
    case 'focus':
      return <FocusDuJour />;
    case 'exercices':
      return <Exercices />;
    case 'fiche':
      return <FicheExo exo={e.exo} />;
    case 'notes':
      return <Notes />;
    case 'note':
      return <Note id={e.id} />;
    case 'reglages':
      return <Reglages />;
    case 'halteres':
      return <MesHalteres />;
    case 'materiel':
      return <MonMateriel />;
    case 'biche':
      return <BicheEcran />;
    case 'calendrier':
      return <Calendrier />;
    case 'seance-passee':
      return <SeancePassee date={e.date} />;
    case 'seance-prevue':
      return <SeancePrevue seance={e.seance} />;
    case 'en-plus':
      return <EnPlus />;
    case 'bilan':
      return <Bilan />;
  }
}

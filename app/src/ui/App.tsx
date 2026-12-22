import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { commencerEssai, essaiFini, reglagesDeLEssai } from '../moteur/essai';
import { type EtatApp, nouvelleApp } from '../moteur/etat';
import { type Film, enregistrer as enregistrerFilm, nouveauFilm, seriesFaites } from '../moteur/film';
import { type Focus, seanceDuJour } from '../moteur/focus';
import { avertissementDuJour } from '../moteur/plan';
import { type DateISO, ajouterJours, jourDeLaSemaine } from '../moteur/rythme';
import type { Seance } from '../moteur/seances';
import { semaineReelle } from '../moteur/semaine';
import { lireFichier } from '../stockage/donnees';
import { charger, demanderStockagePersistant, enregistrer, magasinDuTelephone } from '../stockage/magasin';
import { type Souci, ajouterSouci, lireSoucis } from '../stockage/soucis';
import { ecrireFilm, ecrireMemo, lireFilm, lireMemo } from '../stockage/souvenirs';
import { BoutonPrincipal } from './composants';
import { type Contexte, Ctx, type Ecran } from './contexte';
import { dateLocale } from './dates';
import { Accueil } from './ecrans/accueil/Accueil';
import { BicheEcran } from './ecrans/BicheEcran';
import { Bilan } from './ecrans/Bilan';
import { Calendrier } from './ecrans/Calendrier';
import { Corps } from './ecrans/Corps';
import { EnPlus } from './ecrans/EnPlus';
import { BoutonSouci, EcranFinEssai } from './ecrans/Essai';
import { Exercices } from './ecrans/Exercices';
import { FicheExo } from './ecrans/FicheExo';
import { FocusDuJour } from './ecrans/FocusDuJour';
import { Note } from './ecrans/Note';
import { Notes } from './ecrans/Notes';
import { Halteres } from './ecrans/reglages/MesHalteres';
import { MonMateriel } from './ecrans/reglages/MonMateriel';
import { Reglages } from './ecrans/reglages/Reglages';
import { EcranSeance } from './ecrans/seance/EcranSeance';
import { SeancePassee } from './ecrans/SeancePassee';
import { SeancePrevue } from './ecrans/SeancePrevue';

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

/** Premier lancement : le programme démarre le lundi qui vient (ou aujourd'hui si on est lundi). */
export function departParDefaut(aujourdhui: DateISO): DateISO {
  const j = jourDeLaSemaine(aujourdhui);
  return j === 0 ? aujourdhui : ajouterJours(aujourdhui, 7 - j);
}

export function App() {
  const magasins = useMemo(() => ({ reel: magasinDuTelephone('etat'), essai: magasinDuTelephone('essai'), soucis: magasinDuTelephone('soucis') }), []);
  const [reel, setReel] = useState<EtatApp | null>(null);
  const [essai, setEssai] = useState<EtatApp | null>(null);
  const reelRef = useRef<EtatApp | null>(null);
  const essaiRef = useRef<EtatApp | null>(null);
  const [soucis, setSoucis] = useState<Souci[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [sauvegardeKo, setSauvegardeKo] = useState(false);
  const [aujourdhui, setAujourdhui] = useState(jourDuTelephone());
  const [pile, setPile] = useState<Ecran[]>([{ nom: 'accueil' }]);
  const [film, setFilmEtat] = useState<Film | null>(null);
  const [focus, setFocus] = useState<Focus | null>(lireMemo().focus);

  const suivre = (p: Promise<void>) =>
    p.then(
      () => setSauvegardeKo(false),
      () => setSauvegardeKo(true),
    );
  const ecrireReel = (n: EtatApp) => {
    reelRef.current = n;
    setReel(n);
    suivre(enregistrer(magasins.reel, n));
  };
  const ecrireEssai = (n: EtatApp | null) => {
    essaiRef.current = n;
    setEssai(n);
    suivre(n ? enregistrer(magasins.essai, n) : magasins.essai.effacer());
  };
  const ecrireSoucis = (l: Souci[]) => {
    setSoucis(l);
    suivre(l.length ? magasins.soucis.ecrire(JSON.stringify(l)) : magasins.soucis.effacer());
  };

  // Chargement
  useEffect(() => {
    void demanderStockagePersistant();
    // L'essai et les soucis sont accessoires : s'ils sont illisibles, les vraies données s'ouvrent quand même.
    Promise.all([charger(magasins.reel), charger(magasins.essai).catch(() => null), magasins.soucis.lire().catch(() => null)])
      .then(([a, e, so]) => {
        let etat = a ?? nouvelleApp(departParDefaut(aujourdhui));
        if (!a) ecrireReel(etat);
        let actif = e;
        // Séance en cours retrouvée
        const f = lireFilm();
        if (f) {
          if (f.date === aujourdhui) {
            setFilmEtat(f);
            setPile([{ nom: 'accueil' }, { nom: 'seance' }]);
          } else {
            if (!f.enregistre && seriesFaites(f) > 0) {
              if (actif) {
                actif = enregistrerFilm(actif, f);
                ecrireEssai(actif);
              } else {
                etat = enregistrerFilm(etat, f);
                ecrireReel(etat);
              }
            }
            ecrireFilm(null);
          }
        }
        reelRef.current = etat;
        essaiRef.current = actif;
        setReel(etat);
        setEssai(actif);
        setSoucis(lireSoucis(so));
      })
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : String(e)));
  }, []);

  // Nouveau jour (app restée ouverte, téléphone réveillé)
  useEffect(() => {
    const maj = () => setAujourdhui(jourDuTelephone());
    document.addEventListener('visibilitychange', maj);
    const id = setInterval(maj, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', maj);
      clearInterval(id);
    };
  }, []);

  // Retour en haut à chaque changement d'écran
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pile]);

  if (erreur)
    return (
      <EcranErreur
        message={erreur}
        onImporter={(t) => {
          try {
            const a = lireFichier(t);
            ecrireReel(a);
            ecrireEssai(null);
            ecrireFilm(null);
            setErreur(null);
          } catch (e) {
            setErreur(e instanceof Error ? e.message : String(e));
          }
        }}
      />
    );
  if (!reel) return <div class="ecran" aria-busy="true" />;

  const app = essai ?? reel;
  /** Remplace toutes les données : l'essai, la séance en cours et les petits souvenirs de l'interface s'en vont aussi. */
  const toutRemplacer = (n: EtatApp) => {
    ecrireReel(n);
    ecrireEssai(null);
    setFilm(null);
    setFocus(null);
    ecrireMemo({ legereRefusee: null, rappelVu: null, focus: null });
  };
  const avantDepart = aujourdhui < app.depart;
  const setFilm = (f: Film | null) => {
    setFilmEtat(f);
    ecrireFilm(f);
  };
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
      setFilm(nouveauFilm(a, avecFocus, semaine, aujourdhui, Date.now(), { enPlus, avertissement: avert }));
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
      const e = essaiRef.current;
      if (e) ecrireReel(reglagesDeLEssai(reelRef.current as EtatApp, e));
      ecrireEssai(null);
      setFilm(null);
      setFocus(null);
      ecrireMemo({ legereRefusee: null, rappelVu: null, focus: null });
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
      {finEssai ? <EcranFinEssai /> : rendre(ecran, film, setFilm)}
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
      {sauvegardeKo && (
        <div role="alert" style="position: fixed; left: 12px; right: 12px; bottom: calc(90px + env(safe-area-inset-bottom)); background: #B3261E; color: #FFFFFF; border-radius: 16px; padding: 10px 14px; font-size: 14px; font-weight: 800; z-index: 30">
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
      return <Halteres />;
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

function EcranErreur(p: { message: string; onImporter: (texte: string) => void }) {
  return (
    <div class="ecran" style="gap: 16px">
      <h1 style="font-size: 28px">Oups</h1>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Les données de l'app n'ont pas pu être lues :</span>
      <div style="background: #FFF1C9; border-radius: 20px; padding: 14px 16px; font-size: 15px; font-weight: 700; color: #4A3A00">{p.message}</div>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Rien n'est effacé. Tu peux importer ta dernière sauvegarde.</span>
      <label style="margin-top: auto">
        <span class="visuellement-cache">Choisir le fichier de sauvegarde</span>
        <input
          type="file"
          accept="application/json,.json"
          style="display: none"
          onChange={(ev) => {
            const f = (ev.currentTarget as HTMLInputElement).files?.[0];
            if (f) void f.text().then(p.onImporter);
          }}
        />
        <BoutonPrincipal onClick={() => (document.querySelector('input[type=file]') as HTMLInputElement | null)?.click()} style="width: 100%">
          Importer une sauvegarde
        </BoutonPrincipal>
      </label>
    </div>
  );
}

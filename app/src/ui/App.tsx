/** L'app : chargement des données, sauvegarde à chaque action, navigation entre les écrans. */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { appliquerFocus, avertissementDuJour } from '../moteur/actions';
import { type EtatApp, nouvelleApp, semaineReelle } from '../moteur/app';
import type { Seance } from '../moteur/programme';
import { type DateISO, ajouterJours, jourDeLaSemaine } from '../moteur/rythme';
import { charger, demanderStockagePersistant, enregistrer, magasinDuTelephone } from '../stockage/magasin';
import { BoutonPrincipal } from './composants';
import { Ctx, type Contexte, type Ecran, type Focus } from './contexte';
import { dateLocale } from './dates';
import { type Film, enregistrer as enregistrerFilm, nouveauFilm, seriesFaites } from './film';
import { ecrireFilm, ecrireMemo, lireFilm, lireMemo } from './memo';
import { Accueil } from './ecrans/Accueil';
import { BicheEcran } from './ecrans/BicheEcran';
import { Bilan } from './ecrans/Bilan';
import { Calendrier, SeancePassee, SeancePrevue } from './ecrans/Calendrier';
import { Corps, FocusDuJour } from './ecrans/Corps';
import { EnPlus } from './ecrans/EnPlus';
import { Exercices, FicheExo } from './ecrans/Exercices';
import { Note, Notes } from './ecrans/Notes';
import { Halteres, MonMateriel, Reglages } from './ecrans/Reglages';
import { EcranSeance } from './ecrans/Seance';
import { lireFichier } from '../stockage/donnees';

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
  const magasin = useMemo(() => magasinDuTelephone(), []);
  const [app, setApp] = useState<EtatApp | null>(null);
  const appRef = useRef<EtatApp | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [sauvegardeKo, setSauvegardeKo] = useState(false);
  const [aujourdhui, setAujourdhui] = useState(jourDuTelephone());
  const [pile, setPile] = useState<Ecran[]>([{ nom: 'accueil' }]);
  const [film, setFilmEtat] = useState<Film | null>(null);
  const [focus, setFocus] = useState<Focus | null>(lireMemo().focus);

  const ecrire = (n: EtatApp) => {
    appRef.current = n;
    setApp(n);
    enregistrer(magasin, n).then(
      () => setSauvegardeKo(false),
      () => setSauvegardeKo(true),
    );
  };

  // Chargement
  useEffect(() => {
    void demanderStockagePersistant();
    charger(magasin)
      .then((a) => {
        let etat = a ?? nouvelleApp(departParDefaut(aujourdhui));
        if (!a) ecrire(etat);
        // Séance en cours retrouvée
        const f = lireFilm();
        if (f) {
          if (f.date === aujourdhui) {
            setFilmEtat(f);
            setPile([{ nom: 'accueil' }, { nom: 'seance' }]);
          } else {
            if (!f.enregistre && seriesFaites(f) > 0) {
              etat = enregistrerFilm(etat, f);
              ecrire(etat);
            }
            ecrireFilm(null);
          }
        }
        appRef.current = etat;
        setApp(etat);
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

  if (erreur) return <EcranErreur message={erreur} onImporter={(t) => {
    try {
      const a = lireFichier(t);
      ecrire(a);
      setErreur(null);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : String(e));
    }
  }} />;
  if (!app) return <div class="ecran" aria-busy="true" />;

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
    maj: (f) => ecrire(f(appRef.current as EtatApp)),
    aller: (e) => setPile((p) => [...p, e]),
    remplacerPar: (e) => setPile((p) => (e.nom === 'accueil' ? [e] : [...p.slice(0, -1), e])),
    retour: () => setPile((p) => (p.length > 1 ? p.slice(0, -1) : p)),
    demarrer: (s: Seance, enPlus = false) => {
      const a = appRef.current as EtatApp;
      const semaine = semaineReelle(a, aujourdhui).semaineProgramme;
      const avecFocus = !enPlus && focus && focus.date === aujourdhui && focus.seance === s.id ? appliquerFocus(a, s, focus.zone, aujourdhui) : s;
      const avert = enPlus ? null : avertissementDuJour(a, avecFocus, aujourdhui);
      setFilm(nouveauFilm(a, avecFocus, semaine, aujourdhui, Date.now(), { enPlus, avertissement: avert }));
      setPile((p) => [...p, { nom: 'seance' }]);
    },
    focus,
    choisirFocus: (f) => {
      setFocus(f);
      ecrireMemo({ ...lireMemo(), focus: f });
    },
  };

  const ecran = pile[pile.length - 1] as Ecran;
  return (
    <Ctx.Provider value={ctx}>
      {rendre(ecran, film, setFilm)}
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
      return <SeancePassee date={e.date} seance={e.seance} />;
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

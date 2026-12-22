import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { type EtatApp, nouvelleApp } from '../moteur/etat';
import { enregistrerFilm, type Film, seriesFaites } from '../moteur/film';
import { type DateISO, departParDefaut } from '../moteur/rythme';
import { lireFichier } from '../stockage/donnees';
import { charger, demanderStockagePersistant, enregistrer, magasinDuTelephone } from '../stockage/magasin';
import { lireSoucis, type Souci } from '../stockage/soucis';
import { ecrireFilm, lireFilm } from '../stockage/souvenirs';

/**
 * Les données d'Yléna : lues au démarrage, enregistrées à chaque changement.
 * `reelRef` et `essaiRef` : toujours la dernière valeur, même quand deux changements se suivent avant l'affichage.
 */
export function useDonnees(aujourdhui: DateISO, seanceRetrouvee: () => void) {
  const magasins = useMemo(
    () => ({ reel: magasinDuTelephone('etat'), essai: magasinDuTelephone('essai'), soucis: magasinDuTelephone('soucis') }),
    [],
  );
  const [reel, setReel] = useState<EtatApp | null>(null);
  const [essai, setEssai] = useState<EtatApp | null>(null);
  const reelRef = useRef<EtatApp | null>(null);
  const essaiRef = useRef<EtatApp | null>(null);
  const [soucis, setSoucis] = useState<Souci[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [sauvegardeKo, setSauvegardeKo] = useState(false);
  const [film, setFilm] = useState<Film | null>(null);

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

  const changerFilm = (f: Film | null) => {
    setFilm(f);
    ecrireFilm(f);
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
            setFilm(f);
            seanceRetrouvee();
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

  /** Données illisibles : une copie importée les remplace. */
  const reparer = (texte: string) => {
    try {
      ecrireReel(lireFichier(texte));
      ecrireEssai(null);
      ecrireFilm(null);
      setErreur(null);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : String(e));
    }
  };

  return {
    reel,
    essai,
    reelRef,
    essaiRef,
    film,
    soucis,
    erreur,
    sauvegardeKo,
    ecrireReel,
    ecrireEssai,
    ecrireSoucis,
    changerFilm,
    reparer,
  };
}

/** Réglages, Mes haltères, Mon matériel (maquette Reglages ; Mon matériel : onglet Semaine type, décision du 09/12). */
import { useState } from 'preact/hooks';
import { changerDateDeDepart, changerJoursDeSalle, changerReglagesMateriel } from '../../moteur/actions';
import { choisirFormule } from '../../moteur/app';
import { EXERCICES } from '../../moteur/bibliotheque';
import { kg } from '../../moteur/textesCharges';
import {
  type Materiel,
  type TailleDisque,
  BARRE_DROITE_DEFAUT,
  BARRE_EZ_DEFAUT,
  MACHINE_PRESSE,
  VIDE_INCONNU,
  avecBarre,
  avecHalteres,
  avecMachine,
  avecPlusPetitDisque,
  listeHalteres,
  reglageMachine,
} from '../../moteur/materiel';
import { ajouterJours } from '../../moteur/rythme';
import { exporter, importer } from '../../stockage/donnees';
import { BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Entete, Feuille, Surtitre } from '../composants';
import { useCtx } from '../contexte';
import { INITIALES_JOURS, dateEntete, dateLongue } from '../dates';
import { partagerFichier } from '../partage';
import { envoyerSoucis } from './Essai';

const LIGNE = 'padding: 11px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; border: none; background: none; color: #2D3436; text-align: left';

/** « 2,5 » → 2500 g ; `null` si illisible. */
export function lireKg(t: string, max = 200): number | null {
  const n = Number(t.trim().replace(',', '.').replace(/\s*kg$/i, ''));
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n * 1000);
}

function kgSansUnite(g: number): string {
  return kg(g).replace(' kg', '');
}

export function Reglages() {
  const { app, aujourdhui, jourProgramme, maj, aller, reel, essai, soucis, terminerEssai, viderSoucis, majReel, importerCopie, toutEffacer } = useCtx();
  const [disque, setDisque] = useState(false);
  const [arreterEssai, setArreterEssai] = useState(false);
  const [effacerSoucis, setEffacerSoucis] = useState(false);
  const [effacement, setEffacement] = useState<null | 'question' | 'sur'>(null);
  const [dateOuverte, setDateOuverte] = useState(false);
  const [aImporter, setAImporter] = useState<{ texte: string; erreur: string | null } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageSoucis, setMessageSoucis] = useState<string | null>(null);
  const formule = app.formules.length ? (app.formules[app.formules.length - 1] as { formule: 3 | 4 }).formule : 4;
  const h = listeHalteres(app.materiel);
  const changerMat = (m: Materiel) => maj((a) => changerReglagesMateriel(a, m, jourProgramme));

  const exporterCopie = async () => {
    const r = exporter(reel, aujourdhui); // toujours les vraies données, même pendant la semaine d'essai
    try {
      if ((await partagerFichier(r.nom, r.texte, 'application/json')) === 'annule') return;
      majReel(() => r.etat);
      setMessage('Copie créée. Range-la dans Fichiers ou iCloud.');
    } catch {
      setMessage("La copie n'a pas pu être créée.");
    }
  };

  return (
    <div class="ecran" style="padding-top: calc(24px + env(safe-area-inset-top))">
      <Entete titre="Réglages" />
      <div class="defile">
        <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
          <Surtitre>Mes jours de salle</Surtitre>
          <div style="display: flex; gap: 5px">
            {INITIALES_JOURS.map((l, j) => {
              const actif = app.joursDeSalle.includes(j);
              const noms = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
              return (
                <button
                  key={j}
                  aria-pressed={actif}
                  aria-label={noms[j]}
                  onClick={() => maj((a) => changerJoursDeSalle(a, actif ? a.joursDeSalle.filter((x) => x !== j) : [...a.joursDeSalle, j]))}
                  style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 14px; font-weight: 800; padding: 0`}
                >
                  {l}
                </button>
              );
            })}
          </div>
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">L'app place les séances sur ces jours, en respectant les règles de repos.</span>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
          <Surtitre>Séances dès la semaine 14</Surtitre>
          <div role="radiogroup" style="display: flex; gap: 6px">
            {([3, 4] as const).map((f) => (
              <button
                key={f}
                role="radio"
                aria-checked={formule === f}
                onClick={() => maj((a) => choisirFormule(a, f, jourProgramme))}
                style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${formule === f ? '#2A72B5' : '#F3F1EE'}; color: ${formule === f ? '#FFFFFF' : '#4F5659'}; font-size: 15px; font-weight: 800`}
              >
                {f === 3 ? '3' : '4 + bonus'}
              </button>
            ))}
          </div>
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">Modifiable quand tu veux. Effet le lundi suivant, charges gardées.</span>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 4px 16px; display: flex; flex-direction: column`}>
          <button style={LIGNE} onClick={() => setDateOuverte(true)}>
            <span style="font-size: 16px; font-weight: 800">Début du programme</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{dateLongue(reel.depart)}</span>
          </button>
          <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => aller({ nom: 'halteres' })}>
            <span style="font-size: 16px; font-weight: 800">Mes haltères</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{h.length ? `${kgSansUnite(h[0] as number)} à ${kg(h[h.length - 1] as number)}` : 'aucun'} ›</span>
          </button>
          <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => setDisque(true)}>
            <span style="font-size: 16px; font-weight: 800">Mon plus petit disque</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{kg(app.materiel.plusPetitDisque)} ›</span>
          </button>
          <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => aller({ nom: 'materiel' })}>
            <span style="font-size: 16px; font-weight: 800">Mon matériel</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">barres, machines ›</span>
          </button>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
          <div style="display: flex; justify-content: space-between; align-items: baseline">
            <Surtitre>Sauvegarde</Surtitre>
            <span style="font-size: 13px; font-weight: 700; color: #2E6B2A">Auto sur ce téléphone</span>
          </div>
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">
            {reel.derniereCopie ? `Dernière copie : ${dateEntete(reel.derniereCopie).toLowerCase()}` : 'Aucune copie pour l’instant.'} Rappel chaque dimanche.
          </span>
          <div style="display: flex; gap: 8px">
            <button onClick={() => void exporterCopie()} style="flex: 1; height: 46px; border: none; border-radius: 23px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800">
              Exporter
            </button>
            <label style="flex: 1; height: 46px; border: 2px solid #8CC9A3; border-radius: 23px; background: #FFFFFF; color: #2E6B45; font-size: 15px; font-weight: 800; display: flex; align-items: center; justify-content: center; cursor: pointer">
              Importer
              <input
                type="file"
                accept="application/json,.json"
                style="display: none"
                onChange={(ev) => {
                  const input = ev.currentTarget as HTMLInputElement;
                  const f = input.files?.[0];
                  input.value = '';
                  if (!f) return;
                  void f.text().then((texte) => {
                    try {
                      importer(texte);
                      setAImporter({ texte, erreur: null });
                    } catch (e) {
                      setAImporter({ texte, erreur: e instanceof Error ? e.message : String(e) });
                    }
                  });
                }}
              />
            </label>
          </div>
          {message && <span style="font-size: 13px; font-weight: 800; color: #2E6B45">{message}</span>}
        </div>
        {essai && (
          <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
            <Surtitre>Semaine d'essai</Surtitre>
            <span style="font-size: 13px; font-weight: 700; color: #4F5659">Rien ne compte. Tout est effacé le {dateLongue(reel.depart)}, jour du vrai départ. Les réglages de la salle sont gardés.</span>
            <BoutonSecondaire onClick={() => setArreterEssai(true)} style="height: 46px; font-size: 15px">
              Arrêter l'essai maintenant
            </BoutonSecondaire>
          </div>
        )}
        {soucis.length > 0 && (
          <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
            <Surtitre>Soucis signalés · {soucis.length}</Surtitre>
            <span style="font-size: 13px; font-weight: 700; color: #4F5659">Une page avec les captures, à envoyer à Mewen.</span>
            <div style="display: flex; gap: 8px">
              <button onClick={() => void envoyerSoucis(soucis, aujourdhui).then(setMessageSoucis)} style="flex: 1; height: 46px; border: none; border-radius: 23px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800">
                Envoyer à Mewen
              </button>
              <button onClick={() => setEffacerSoucis(true)} style="flex: 1; height: 46px; border: 2px solid #8CC9A3; border-radius: 23px; background: #FFFFFF; color: #2E6B45; font-size: 15px; font-weight: 800">
                Effacer
              </button>
            </div>
            {messageSoucis && <span style="font-size: 13px; font-weight: 800; color: #2E6B45">{messageSoucis}</span>}
          </div>
        )}
        <button onClick={() => setEffacement('question')} style="border: none; background: none; min-height: 44px; font-size: 14px; font-weight: 800; color: #4F5659; text-decoration: underline">
          Tout effacer et repartir de zéro
        </button>
      </div>
      {effacement && (
        <Feuille label="Tout effacer" onFermer={() => setEffacement(null)}>
          <h2 style="font-size: 24px">{effacement === 'question' ? 'Tout effacer ?' : 'Tu es sûre ?'}</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            {effacement === 'question'
              ? "Séances, charges, notes, biche et réglages : tout s'en va de ce téléphone. L'app sera comme au premier jour. Pour garder une trace, exporte d'abord une copie."
              : "Dernière question. Sans copie exportée, on ne peut pas revenir en arrière."}
          </span>
          <BoutonPrincipal onClick={() => setEffacement(null)}>Garder mes données</BoutonPrincipal>
          <BoutonSecondaire
            onClick={() => {
              if (effacement === 'question') setEffacement('sur');
              else toutEffacer();
            }}
          >
            {effacement === 'question' ? 'Continuer' : 'Tout effacer'}
          </BoutonSecondaire>
        </Feuille>
      )}
      {arreterEssai && (
        <Feuille label="Arrêter l'essai" onFermer={() => setArreterEssai(false)}>
          <h2 style="font-size: 24px">Arrêter la semaine d'essai ?</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">Les séances, charges et notes de l'essai sont effacées. Les réglages de la salle sont gardés. Le vrai programme commence le {dateLongue(reel.depart)}.</span>
          <div style="display: flex; gap: 10px; align-items: center">
            <BoutonSecondaire onClick={() => setArreterEssai(false)} style="flex: 1">
              Continuer l'essai
            </BoutonSecondaire>
            <BoutonPrincipal style="flex: 1" onClick={terminerEssai}>
              Arrêter
            </BoutonPrincipal>
          </div>
        </Feuille>
      )}
      {effacerSoucis && (
        <Feuille label="Effacer les soucis" onFermer={() => setEffacerSoucis(false)}>
          <h2 style="font-size: 24px">Effacer les soucis signalés ?</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">À faire une fois qu'ils sont envoyés à Mewen.</span>
          <div style="display: flex; gap: 10px; align-items: center">
            <BoutonSecondaire onClick={() => setEffacerSoucis(false)} style="flex: 1">
              Garder
            </BoutonSecondaire>
            <BoutonPrincipal
              style="flex: 1"
              onClick={() => {
                viderSoucis();
                setEffacerSoucis(false);
              }}
            >
              Effacer
            </BoutonPrincipal>
          </div>
        </Feuille>
      )}
      {disque && (
        <Feuille label="Mon plus petit disque" onFermer={() => setDisque(false)}>
          <h2 style="font-size: 24px">Mon plus petit disque</h2>
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">Le plus petit disque de ta salle, pour les barres et la presse. Toutes les hausses s'adaptent.</span>
          <div style="display: flex; gap: 8px">
            {([1250, 2500, 5000] as TailleDisque[]).map((t) => {
              const actif = app.materiel.plusPetitDisque === t;
              return (
                <button
                  key={t}
                  aria-pressed={actif}
                  onClick={() => {
                    changerMat(avecPlusPetitDisque(app.materiel, t));
                    setDisque(false);
                  }}
                  style={`flex: 1; height: 52px; border: none; border-radius: 16px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 16px; font-weight: 800`}
                >
                  {kg(t)}
                </button>
              );
            })}
          </div>
        </Feuille>
      )}
      {dateOuverte && <FeuilleDate onFermer={() => setDateOuverte(false)} />}
      {aImporter && (
        <Feuille label="Importer une sauvegarde" onFermer={() => setAImporter(null)}>
          {aImporter.erreur ? (
            <>
              <h2 style="font-size: 24px">Fichier refusé</h2>
              <span style="font-size: 16px; font-weight: 700; color: #4F5659">{aImporter.erreur}</span>
              <span style="font-size: 15px; font-weight: 700; color: #4F5659">Rien n'a changé.</span>
              <BoutonPrincipal onClick={() => setAImporter(null)}>Compris</BoutonPrincipal>
            </>
          ) : (
            <>
              <h2 style="font-size: 24px">Tout remplacer par cette copie ?</h2>
              <span style="font-size: 16px; font-weight: 700; color: #4F5659">Les données actuelles du téléphone sont remplacées par celles du fichier.</span>
              <div style="display: flex; gap: 10px; align-items: center">
                <BoutonSecondaire onClick={() => setAImporter(null)} style="flex: 1">
                  Annuler
                </BoutonSecondaire>
                <BoutonPrincipal
                  style="flex: 1.4"
                  onClick={() => {
                    const etat = importer(aImporter.texte);
                    importerCopie(etat);
                    setAImporter(null);
                    setMessage('Copie importée.');
                  }}
                >
                  Remplacer
                </BoutonPrincipal>
              </div>
            </>
          )}
        </Feuille>
      )}
    </div>
  );
}

function FeuilleDate(p: { onFermer: () => void }) {
  const { reel, majReel, aujourdhui } = useCtx();
  const [d, setD] = useState(reel.depart);
  // Au-delà de 2 ans, c'est une année mal tapée.
  const min = ajouterJours(aujourdhui, -730);
  const max = ajouterJours(aujourdhui, 730);
  const valable = /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= min && d <= max;
  const dejaCommence = reel.journal.length > 0;
  return (
    <Feuille label="Début du programme" onFermer={p.onFermer}>
      <h2 style="font-size: 24px">Début du programme</h2>
      <label>
        <span class="visuellement-cache">Date de départ</span>
        <input type="date" value={d} min={min} max={max} onInput={(ev) => setD((ev.currentTarget as HTMLInputElement).value)} />
      </label>
      {dejaCommence && <span style="font-size: 14px; font-weight: 700; color: #6B4E00">Attention : les semaines du programme sont recomptées depuis cette date.</span>}
      <BoutonPrincipal
        disabled={!valable}
        onClick={() => {
          majReel((a) => changerDateDeDepart(a, d));
          p.onFermer();
        }}
      >
        Valider
      </BoutonPrincipal>
    </Feuille>
  );
}

const HALTERES_PROPOSES = [500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 12500, 13000, 14000, 15000, 16000, 17500, 18000, 20000, 22500, 24000, 25000, 27500, 30000];

export function Halteres() {
  const { app, jourProgramme, maj } = useCtx();
  const [autre, setAutre] = useState('');
  const liste = listeHalteres(app.materiel);
  const tous = [...new Set([...HALTERES_PROPOSES, ...liste])].sort((a, b) => a - b);
  const changer = (l: number[]) => maj((a) => changerReglagesMateriel(a, avecHalteres(a.materiel, l), jourProgramme));
  const g = lireKg(autre, 60);
  return (
    <div class="ecran">
      <Entete titre="Mes haltères" />
      <span style="font-size: 15px; font-weight: 700; color: #4F5659; flex-shrink: 0">Touche les poids qui existent dans ta salle (un haltère). Un poids retiré n'est plus jamais proposé.</span>
      <div class="defile">
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">
          {tous.map((x) => {
            const actif = liste.includes(x);
            return (
              <button
                key={x}
                aria-pressed={actif}
                disabled={actif && liste.length === 1}
                onClick={() => changer(actif ? liste.filter((y) => y !== x) : [...liste, x])}
                style={`height: 48px; border: none; border-radius: 16px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 15px; font-weight: 800; padding: 0`}
              >
                {kg(x)}
              </button>
            );
          })}
        </div>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
          <Surtitre>Un autre poids</Surtitre>
          <div style="display: flex; gap: 8px; align-items: center">
            <input type="text" inputMode="decimal" placeholder="Ex. 7,5" value={autre} onInput={(ev) => setAutre((ev.currentTarget as HTMLInputElement).value)} aria-label="Autre poids en kilos" />
            <button
              disabled={g === null || g === 0}
              onClick={() => {
                if (g) changer([...liste, g]);
                setAutre('');
              }}
              style="height: 48px; padding: 0 16px; border: none; border-radius: 24px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800; flex-shrink: 0"
            >
              Ajouter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Les machines de la bibliothèque, avec les exercices qui s'en servent. */
export function machinesDeLaBibliotheque(): { id: string; exos: string[] }[] {
  const res = new Map<string, string[]>();
  for (const e of EXERCICES) if (e.equipement.type === 'machine') res.set(e.equipement.machine, [...(res.get(e.equipement.machine) ?? []), e.nom]);
  return [...res.entries()].map(([id, exos]) => ({ id, exos })).sort((a, b) => (a.id === MACHINE_PRESSE ? -1 : b.id === MACHINE_PRESSE ? 1 : a.exos[0]! < b.exos[0]! ? -1 : 1));
}

function ChampPoids(p: { label: string; valeur: number | null; inconnu: number; onChange: (g: number | null) => void }) {
  const [t, setT] = useState(p.valeur === null ? '' : kgSansUnite(p.valeur));
  const valider = () => {
    const g = lireKg(t);
    if (g !== null && t.trim() !== '') p.onChange(g);
    else setT(p.valeur === null ? '' : kgSansUnite(p.valeur));
  };
  return (
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span style="font-size: 14px; font-weight: 800; color: #4F5659">{p.label}</span>
      <div style="display: flex; gap: 8px; align-items: center">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`${p.label} en kilos`}
          placeholder={p.valeur === null ? '?' : ''}
          value={t}
          onInput={(ev) => setT((ev.currentTarget as HTMLInputElement).value)}
          onBlur={valider}
          onKeyDown={(ev) => ev.key === 'Enter' && (ev.currentTarget as HTMLInputElement).blur()}
        />
        <span style="font-size: 16px; font-weight: 800">kg</span>
        <button
          aria-pressed={p.valeur === null}
          onClick={() => {
            setT('');
            p.onChange(null);
          }}
          style={`height: 48px; padding: 0 10px; border: none; border-radius: 16px; background: ${p.valeur === null ? '#2A72B5' : '#F3F1EE'}; color: ${p.valeur === null ? '#FFFFFF' : '#4F5659'}; font-size: 13px; font-weight: 800; flex-shrink: 0`}
        >
          Je ne sais pas
        </button>
      </div>
      {p.valeur === null && <span style="font-size: 13px; font-weight: 700; color: #4F5659">Je ne sais pas : l'app prend {kg(p.inconnu)}, pour monter doucement.</span>}
    </div>
  );
}

export function MonMateriel() {
  const { app, jourProgramme, maj } = useCtx();
  const m = app.materiel;
  const changer = (n: Materiel) => maj((a) => changerReglagesMateriel(a, n, jourProgramme));
  return (
    <div class="ecran">
      <Entete titre="Mon matériel" />
      <span style="font-size: 15px; font-weight: 700; color: #4F5659; flex-shrink: 0">Modifiable à tout moment. Un changement compte dès la séance suivante.</span>
      <div class="defile">
        <Surtitre>Barres</Surtitre>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px`}>
          <ChampPoids label={`Barre droite (${kgSansUnite(BARRE_DROITE_DEFAUT)} kg en général)`} valeur={m.barres.droite} inconnu={VIDE_INCONNU.barreDroite} onChange={(g) => changer(avecBarre(m, 'droite', g))} />
          <ChampPoids label={`Barre EZ (${kgSansUnite(BARRE_EZ_DEFAUT)} kg en général)`} valeur={m.barres.ez} inconnu={VIDE_INCONNU.barreEz} onChange={(g) => changer(avecBarre(m, 'ez', g))} />
        </div>
        <Surtitre style="margin-top: 6px">Machines</Surtitre>
        <span style="font-size: 13px; font-weight: 700; color: #4F5659">À crans : une pile de poids avec une goupille. À disques : on ajoute des disques de chaque côté. Changer le type relance la séance test de la machine.</span>
        {machinesDeLaBibliotheque().map((x) => {
          const r = reglageMachine(m, x.id);
          return (
            <div key={x.id} style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px`}>
              <span style="font-size: 16px; font-weight: 800">{x.id === MACHINE_PRESSE ? 'Presse' : x.exos.length > 3 ? `Poulie (${x.exos.length} exercices)` : x.exos.join(' · ')}</span>
              <div role="radiogroup" style="display: flex; gap: 6px">
                {(['crans', 'disques'] as const).map((t) => (
                  <button
                    key={t}
                    role="radio"
                    aria-checked={r.type === t}
                    onClick={() => r.type !== t && changer(avecMachine(m, x.id, { type: t, vide: r.vide }))}
                    style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${r.type === t ? '#2A72B5' : '#F3F1EE'}; color: ${r.type === t ? '#FFFFFF' : '#4F5659'}; font-size: 15px; font-weight: 800`}
                  >
                    {t === 'crans' ? 'À crans' : 'À disques'}
                  </button>
                ))}
              </div>
              {r.type === 'disques' && (
                <ChampPoids
                  label={x.id === MACHINE_PRESSE ? 'Poids du chariot à vide' : 'Poids à vide (levier)'}
                  valeur={r.vide}
                  inconnu={x.id === MACHINE_PRESSE ? VIDE_INCONNU.presse : VIDE_INCONNU.autreMachine}
                  onChange={(g) => changer(avecMachine(m, x.id, { type: 'disques', vide: g }))}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

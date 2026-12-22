import { useState } from 'preact/hooks';
import { JOURS } from '../../../moteur/calendrier';
import { type Materiel, type TailleDisque, avecPlusPetitDisque, listeHalteres } from '../../../moteur/materiel';
import { changerJoursDeSalle, changerReglagesMateriel } from '../../../moteur/reglages';
import { choisirFormule } from '../../../moteur/semaine';
import { kg, kgSansUnite } from '../../../moteur/textesCharges';
import { exporter, importer } from '../../../stockage/donnees';
import { BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Entete, Feuille, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { INITIALES_JOURS, dateEntete, dateLongue } from '../../dates';
import { envoyerSoucis, partagerFichier } from '../../partage';
import { FeuilleDate } from './FeuilleDate';

const LIGNE =
  'padding: 11px 0; display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; border: none; background: none; color: #2D3436; text-align: left';

export function Reglages() {
  const {
    app,
    aujourdhui,
    jourProgramme,
    maj,
    aller,
    reel,
    essai,
    soucis,
    terminerEssai,
    viderSoucis,
    majReel,
    importerCopie,
    toutEffacer,
  } = useCtx();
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
              return (
                <button
                  key={j}
                  aria-pressed={actif}
                  aria-label={JOURS[j]}
                  onClick={() => maj((a) => changerJoursDeSalle(a, actif ? a.joursDeSalle.filter((x) => x !== j) : [...a.joursDeSalle, j]))}
                  style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${actif ? '#2A72B5' : '#F3F1EE'}; color: ${actif ? '#FFFFFF' : '#4F5659'}; font-size: 14px; font-weight: 800; padding: 0`}
                >
                  {l}
                </button>
              );
            })}
          </div>
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">
            L'app place les séances sur ces jours, en respectant les règles de repos.
          </span>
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
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">
            Modifiable quand tu veux. Effet le lundi suivant, charges gardées.
          </span>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 4px 16px; display: flex; flex-direction: column`}>
          <button style={LIGNE} onClick={() => setDateOuverte(true)}>
            <span style="font-size: 16px; font-weight: 800">Début du programme</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{dateLongue(reel.depart)}</span>
          </button>
          <button style={`${LIGNE}; border-top: 1px solid #EEEBE6`} onClick={() => aller({ nom: 'halteres' })}>
            <span style="font-size: 16px; font-weight: 800">Mes haltères</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">
              {h.length ? `${kgSansUnite(h[0] as number)} à ${kg(h[h.length - 1] as number)}` : 'aucun'} ›
            </span>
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
            {reel.derniereCopie ? `Dernière copie : ${dateEntete(reel.derniereCopie).toLowerCase()}` : 'Aucune copie pour l’instant.'}{' '}
            Rappel chaque dimanche.
          </span>
          <div style="display: flex; gap: 8px">
            <button
              onClick={() => void exporterCopie()}
              style="flex: 1; height: 46px; border: none; border-radius: 23px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800"
            >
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
            <span style="font-size: 13px; font-weight: 700; color: #4F5659">
              Rien ne compte. Tout est effacé le {dateLongue(reel.depart)}, jour du vrai départ. Les réglages de la salle sont gardés.
            </span>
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
              <button
                onClick={() => void envoyerSoucis(soucis, aujourdhui).then(setMessageSoucis)}
                style="flex: 1; height: 46px; border: none; border-radius: 23px; background: #2A72B5; color: #FFFFFF; font-size: 15px; font-weight: 800"
              >
                Envoyer à Mewen
              </button>
              <button
                onClick={() => setEffacerSoucis(true)}
                style="flex: 1; height: 46px; border: 2px solid #8CC9A3; border-radius: 23px; background: #FFFFFF; color: #2E6B45; font-size: 15px; font-weight: 800"
              >
                Effacer
              </button>
            </div>
            {messageSoucis && <span style="font-size: 13px; font-weight: 800; color: #2E6B45">{messageSoucis}</span>}
          </div>
        )}
        <button
          onClick={() => setEffacement('question')}
          style="border: none; background: none; min-height: 44px; font-size: 14px; font-weight: 800; color: #4F5659; text-decoration: underline"
        >
          Tout effacer et repartir de zéro
        </button>
      </div>
      {effacement && (
        <Feuille label="Tout effacer" onFermer={() => setEffacement(null)}>
          <h2 style="font-size: 24px">{effacement === 'question' ? 'Tout effacer ?' : 'Tu es sûre ?'}</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            {effacement === 'question'
              ? "Séances, charges, notes, biche et réglages : tout s'en va de ce téléphone. L'app sera comme au premier jour. Pour garder une trace, exporte d'abord une copie."
              : 'Dernière question. Sans copie exportée, on ne peut pas revenir en arrière.'}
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
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            Les séances, charges et notes de l'essai sont effacées. Les réglages de la salle sont gardés. Le vrai programme commence le{' '}
            {dateLongue(reel.depart)}.
          </span>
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
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">
            Le plus petit disque de ta salle, pour les barres et la presse. Toutes les hausses s'adaptent.
          </span>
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
              <span style="font-size: 16px; font-weight: 700; color: #4F5659">
                Les données actuelles du téléphone sont remplacées par celles du fichier.
              </span>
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

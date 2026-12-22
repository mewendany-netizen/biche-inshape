import { useState } from 'preact/hooks';
import { exporter, importer } from '../../../stockage/donnees';
import { BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Feuille, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { dateEntete } from '../../dates';
import { partagerFichier } from '../../partage';
import type { PropsCarte } from './carte';

type Fichier = { texte: string; erreur: string | null };

/** Exporter et importer : toujours les vraies données, même pendant la semaine d'essai. */
export function Sauvegarde({ montrer }: PropsCarte) {
  const { reel, aujourdhui, majReel } = useCtx();
  const [message, setMessage] = useState<string | null>(null);

  const exporterCopie = async () => {
    const r = exporter(reel, aujourdhui);
    try {
      if ((await partagerFichier(r.nom, r.texte, 'application/json')) === 'annule') return;
      majReel(() => r.etat);
      setMessage('Copie créée. Range-la dans Fichiers ou iCloud.');
    } catch {
      setMessage("La copie n'a pas pu être créée.");
    }
  };

  /** Le fichier est vérifié tout de suite ; rien n'est remplacé avant « Remplacer ». */
  const choisir = async (ev: Event) => {
    const input = ev.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    const fichier: Fichier = { texte: await f.text(), erreur: null };
    try {
      importer(fichier.texte);
    } catch (e) {
      fichier.erreur = e instanceof Error ? e.message : String(e);
    }
    montrer(<FeuilleImport fichier={fichier} onFermer={() => montrer(null)} onImporte={() => setMessage('Copie importée.')} />);
  };

  return (
    <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px`}>
      <div style="display: flex; justify-content: space-between; align-items: baseline">
        <Surtitre>Sauvegarde</Surtitre>
        <span style="font-size: 13px; font-weight: 700; color: #2E6B2A">Auto sur ce téléphone</span>
      </div>
      <span style="font-size: 13px; font-weight: 700; color: #4F5659">
        {reel.derniereCopie ? `Dernière copie : ${dateEntete(reel.derniereCopie).toLowerCase()}` : 'Aucune copie pour l’instant.'} Rappel
        chaque dimanche.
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
          <input type="file" accept="application/json,.json" style="display: none" onChange={(ev) => void choisir(ev)} />
        </label>
      </div>
      {message && <span style="font-size: 13px; font-weight: 800; color: #2E6B45">{message}</span>}
    </div>
  );
}

function FeuilleImport(p: { fichier: Fichier; onFermer: () => void; onImporte: () => void }) {
  const { importerCopie } = useCtx();
  const remplacer = () => {
    importerCopie(importer(p.fichier.texte));
    p.onFermer();
    p.onImporte();
  };
  return (
    <Feuille label="Importer une sauvegarde" onFermer={p.onFermer}>
      {p.fichier.erreur ? (
        <>
          <h2 style="font-size: 24px">Fichier refusé</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">{p.fichier.erreur}</span>
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">Rien n'a changé.</span>
          <BoutonPrincipal onClick={p.onFermer}>Compris</BoutonPrincipal>
        </>
      ) : (
        <>
          <h2 style="font-size: 24px">Tout remplacer par cette copie ?</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">
            Les données actuelles du téléphone sont remplacées par celles du fichier.
          </span>
          <div style="display: flex; gap: 10px; align-items: center">
            <BoutonSecondaire onClick={p.onFermer} style="flex: 1">
              Annuler
            </BoutonSecondaire>
            <BoutonPrincipal style="flex: 1.4" onClick={remplacer}>
              Remplacer
            </BoutonPrincipal>
          </div>
        </>
      )}
    </Feuille>
  );
}

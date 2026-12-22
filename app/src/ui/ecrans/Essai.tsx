/** Semaine d'essai : bouton discret « Signaler un souci » (avec capture pour Mewen) et écran de fin de l'essai. */
import { toPng } from 'html-to-image';
import { useState } from 'preact/hooks';
import { pageSoucis, nomPageSoucis, type Souci } from '../../stockage/soucis';
import { BoutonPrincipal, BoutonSecondaire, Feuille } from '../composants';
import { useCtx } from '../contexte';
import { dateLongue } from '../dates';
import { Biche } from '../images';
import { partagerFichier } from '../partage';

function maintenantLocal(): string {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
}

/** Capture de l'écran tel qu'il est (sans le bouton lui-même). `null` si le navigateur ne sait pas la faire. */
async function capture(): Promise<string | null> {
  const racine = document.getElementById('app');
  if (!racine) return null;
  try {
    return await toPng(racine, {
      pixelRatio: 1,
      backgroundColor: '#FFF8F0',
      width: innerWidth,
      height: innerHeight,
      filter: (n) => !(n instanceof HTMLElement && n.dataset['pasDeCapture'] !== undefined),
    });
  } catch {
    return null;
  }
}

export function BoutonSouci(p: { ecran: string; details: () => Record<string, string>; onGarder: (s: Omit<Souci, 'id' | 'date'>) => void }) {
  const [etat, setEtat] = useState<'rien' | 'capture' | 'feuille' | 'garde'>('rien');
  const [image, setImage] = useState<string | null>(null);
  const [texte, setTexte] = useState('');
  const ouvrir = async () => {
    setEtat('capture');
    setImage(await capture());
    setEtat('feuille');
  };
  return (
    <>
      <button
        data-pas-de-capture=""
        onClick={() => void ouvrir()}
        disabled={etat === 'capture'}
        style="position: fixed; top: calc(3px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); z-index: 25; height: 22px; padding: 0 10px; border: none; border-radius: 11px; background: rgba(252, 231, 168, .95); color: #4A3A00; font-size: 12px; font-weight: 800; white-space: nowrap"
      >
        {etat === 'capture' ? 'Capture…' : etat === 'garde' ? 'Gardé pour Mewen ✓' : "Essai · Signaler un souci"}
      </button>
      {etat === 'feuille' && (
        <div data-pas-de-capture="">
          <Feuille label="Signaler un souci" onFermer={() => setEtat('rien')}>
            <h2 style="font-size: 24px">Un souci ?</h2>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">
              {image ? "La capture de l'écran est gardée pour Mewen." : "La capture n'a pas marché, mais ton mot est gardé."} Dis en quelques mots ce qui ne va pas (facultatif).
            </span>
            {image && <img src={image} alt="Capture de l'écran" style="width: 96px; border-radius: 10px; border: 1px solid #E6E1DA; align-self: center" />}
            <label>
              <span class="visuellement-cache">Le souci en quelques mots</span>
              <textarea value={texte} placeholder="Ex. : le chrono ne s'arrête pas" onInput={(e) => setTexte((e.currentTarget as HTMLTextAreaElement).value)} style="min-height: 80px" />
            </label>
            <BoutonPrincipal
              onClick={() => {
                p.onGarder({ quand: maintenantLocal(), ecran: p.ecran, texte: texte.trim(), image, details: p.details() });
                setTexte('');
                setImage(null);
                setEtat('garde');
                setTimeout(() => setEtat((e) => (e === 'garde' ? 'rien' : e)), 2500);
              }}
            >
              Garder pour Mewen
            </BoutonPrincipal>
          </Feuille>
        </div>
      )}
    </>
  );
}

/** Envoie les soucis à Mewen. Rend le message à montrer, ou `null` si Yléna a annulé. */
export async function envoyerSoucis(soucis: Souci[], aujourdhui: string): Promise<string | null> {
  try {
    return (await partagerFichier(nomPageSoucis(aujourdhui), pageSoucis(soucis), 'text/html')) === 'partage' ? 'Soucis envoyés ✓' : null;
  } catch {
    return "Les soucis n'ont pas pu être envoyés. Ils sont gardés : réessaie.";
  }
}

export function EcranFinEssai() {
  const { reel, aujourdhui, soucis, terminerEssai } = useCtx();
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div class="ecran" style="gap: 16px; align-items: center; text-align: center">
      <div style="background: #DCEEFB; border-radius: 28px; padding: 18px 20px; display: flex; flex-direction: column; align-items: center; gap: 6px; align-self: stretch">
        <Biche palier={1} taille={128} />
        <h1 style="font-size: 28px">La semaine d'essai est finie</h1>
        <span style="font-size: 16px; font-weight: 700; color: #3D5A73">Le vrai programme commence {aujourdhui === reel.depart ? "aujourd'hui" : `le ${dateLongue(reel.depart)}`}.</span>
      </div>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Les séances et les notes de l'essai sont effacées : elles ne comptent pas. Tes réglages de salle (matériel, haltères, jours) sont gardés.</span>
      {soucis.length > 0 && (
        <BoutonSecondaire style="align-self: stretch" onClick={() => void envoyerSoucis(soucis, aujourdhui).then(setMessage)}>
          Envoyer {soucis.length > 1 ? `les ${soucis.length} soucis` : 'le souci'} à Mewen
        </BoutonSecondaire>
      )}
      {message && <span style="font-size: 14px; font-weight: 800; color: #2E6B45">{message}</span>}
      <BoutonPrincipal onClick={terminerEssai} style="align-self: stretch; margin-top: auto">
        C'est parti !
      </BoutonPrincipal>
    </div>
  );
}

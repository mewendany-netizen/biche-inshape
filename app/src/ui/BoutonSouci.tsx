import { useState } from 'preact/hooks';
import { type Souci } from '../stockage/soucis';
import { capture } from './capture';
import { BoutonPrincipal, Feuille } from './composants';

function maintenantLocal(): string {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
}

/** Pendant la semaine d'essai : « Signaler un souci », avec une capture de l'écran pour Mewen. */
export function BoutonSouci(p: {
  ecran: string;
  details: () => Record<string, string>;
  onGarder: (s: Omit<Souci, 'id' | 'date'>) => void;
}) {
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
        {etat === 'capture' ? 'Capture…' : etat === 'garde' ? 'Gardé pour Mewen ✓' : 'Essai · Signaler un souci'}
      </button>
      {etat === 'feuille' && (
        <div data-pas-de-capture="">
          <Feuille label="Signaler un souci" onFermer={() => setEtat('rien')}>
            <h2 style="font-size: 24px">Un souci ?</h2>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">
              {image ? "La capture de l'écran est gardée pour Mewen." : "La capture n'a pas marché, mais ton mot est gardé."} Dis en
              quelques mots ce qui ne va pas (facultatif).
            </span>
            {image && (
              <img
                src={image}
                alt="Capture de l'écran"
                style="width: 96px; border-radius: 10px; border: 1px solid #E6E1DA; align-self: center"
              />
            )}
            <label>
              <span class="visuellement-cache">Le souci en quelques mots</span>
              <textarea
                value={texte}
                placeholder="Ex. : le chrono ne s'arrête pas"
                onInput={(e) => setTexte((e.currentTarget as HTMLTextAreaElement).value)}
                style="min-height: 80px"
              />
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

import { useState } from 'preact/hooks';
import { ChangeCote, Chrono, CompteARebours } from '../../chrono';
import { BoutonPrincipal, Surtitre } from '../../composants';
import { Icone } from '../../icones';
import { minSec } from '../../dates';

/**
 * Étape avec ou sans chrono. Sans chrono : l'écran et son bouton. Avec chrono : l'écran et « Lancer le chrono »,
 * puis « Prête ? 3, 2, 1 », le chrono (côté droit, « Change de côté » 5 s, côté gauche), et la suite toute seule.
 */
export function EtapeChronometree(p: {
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
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M7 4l13 8-13 8z" />
          </svg>
          Lancer le chrono · {duree >= 60 ? minSec(duree) : `${duree} s`}
        </BoutonPrincipal>
        {p.feuilleQuitter}
      </div>
    );
  }
  return (
    <div class="ecran" style="gap: 14px">
      {phase === 'compte' && <CompteARebours haut={enTete(p.cote ? 'Côté droit' : p.titre)} onFin={() => setPhase('droit')} />}
      {phase === 'droit' && (
        <Chrono
          duree={duree}
          haut={enTete(p.cote ? 'Côté droit' : p.titre)}
          ensuite={p.cote ? 'change de côté' : null}
          onFin={() => (p.cote ? setPhase('change') : p.onFini())}
        />
      )}
      {phase === 'change' && <ChangeCote haut={p.haut} onFin={() => setPhase('gauche')} />}
      {phase === 'gauche' && <Chrono duree={duree} haut={enTete('Côté gauche')} ensuite={null} onFin={p.onFini} />}
      {p.feuilleQuitter}
    </div>
  );
}

import { useState } from 'preact/hooks';
import { BoutonPasser, ChangeCote, Chrono, CompteARebours } from '../../chrono';
import { BoutonPrincipal, Surtitre } from '../../composants';
import { Icone } from '../../icones';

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
  /** « Passer », sur tous les écrans du chrono : l'étape ou la série en cours est sautée. */
  onPasser: () => void;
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
        <div style="margin-top: auto; display: flex; align-items: center; gap: 12px; flex-shrink: 0">
          <BoutonPasser onClick={p.onPasser} />
          <BoutonPrincipal onClick={() => setPhase('compte')} style="flex: 2; min-width: 0; padding: 0 8px; font-size: 18px; gap: 8px">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M7 4l13 8-13 8z" />
            </svg>
            Lancer le chrono
          </BoutonPrincipal>
        </div>
        {p.feuilleQuitter}
      </div>
    );
  }
  return (
    <div class="ecran" style="gap: 14px">
      {phase === 'compte' && (
        <CompteARebours haut={enTete(p.cote ? 'Côté droit' : p.titre)} onFin={() => setPhase('droit')} onPasser={p.onPasser} />
      )}
      {phase === 'droit' && (
        <Chrono
          duree={duree}
          haut={enTete(p.cote ? 'Côté droit' : p.titre)}
          ensuite={p.cote ? 'change de côté' : null}
          onFin={() => (p.cote ? setPhase('change') : p.onFini())}
          onPasser={p.onPasser}
        />
      )}
      {phase === 'change' && <ChangeCote haut={p.haut} onFin={() => setPhase('gauche')} onPasser={p.onPasser} />}
      {phase === 'gauche' && <Chrono duree={duree} haut={enTete('Côté gauche')} ensuite={null} onFin={p.onFini} onPasser={p.onPasser} />}
      {p.feuilleQuitter}
    </div>
  );
}

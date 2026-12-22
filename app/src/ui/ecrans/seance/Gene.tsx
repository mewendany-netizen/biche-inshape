import { enregistrerFilm } from '../../../moteur/film';
import { useState } from 'preact/hooks';
import { BoutonPrincipal, BoutonSecondaire, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import type { PropsSeance } from './morceaux';

/** Après une planche : « une gêne au bas-ventre ? » (décide du roll-out). */
export function Gene({ film, setFilm }: PropsSeance) {
  const { maj } = useCtx();
  const [oui, setOui] = useState(false);
  const finir = (gene: boolean) => {
    const f = { ...film, gene };
    maj((app) => enregistrerFilm(app, f));
    setFilm({ ...f, enregistre: true, etape: { t: 'muscles' } });
  };
  return (
    <div class="ecran" style="gap: 16px">
      <Surtitre couleur="#2F6E9E">Planche</Surtitre>
      <h1 style="font-size: 28px; line-height: 1.2">Pendant la planche, une gêne au bas-ventre ?</h1>
      {oui ? (
        <>
          <div style="background: #DCEEFB; border-radius: 24px; padding: 16px 18px; font-size: 16px; font-weight: 700; line-height: 1.4; color: #24364A">
            Parles-en à un médecin ou à un kiné. En attendant, l'app garde des exos d'abdos sans pression sur le bas-ventre.
          </div>
          <BoutonPrincipal onClick={() => finir(true)} style="margin-top: auto">
            Compris
          </BoutonPrincipal>
        </>
      ) : (
        <div style="margin-top: auto; display: flex; gap: 12px">
          <BoutonSecondaire onClick={() => setOui(true)} style="flex: 1">
            Oui
          </BoutonSecondaire>
          <BoutonPrincipal onClick={() => finir(false)} style="flex: 1.4">
            Non, aucune
          </BoutonPrincipal>
        </div>
      )}
    </div>
  );
}

import type { Charge } from '../../../moteur/charges';
import { repondre } from '../../../moteur/film';
import { serieCourante, type Reponse } from '../../../moteur/progression';
import { texteCharge } from '../../../moteur/textesCharges';
import { Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { texteCible } from '../../textes';
import { nomExo, texteSerie, type PropsEtape } from './morceaux';
/** Séance test et montée : « Tu aurais pu en faire combien de plus ? ». */
export function Question({ film, aller, haut, feuilleQuitter }: PropsEtape) {
  const { app } = useCtx();
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const e = film.etape;
  if (e.t !== 'question') return null;
  const x = film.preparee.exos[e.exo];
  const d = film.deroulements[e.exo];
  const s = d ? serieCourante(d) : null;
  if (!x || !d || !s) return null;
  const choix: { r: Reponse; badge: string; fond: string; c: string; titre: string; sous: string }[] = [
    { r: '5+', badge: '5+', fond: '#E5F4E4', c: '#2E6B2A', titre: '5 ou plus', sous: "C'était léger" },
    { r: '2-4', badge: '2-4', fond: '#FFF1C9', c: '#6B4E00', titre: '2 à 4', sous: "Pile ce qu'il faut" },
    { r: '0-1', badge: '0-1', fond: '#E2F1E6', c: '#2E6B45', titre: '0 ou 1', sous: "C'était dur" },
  ];
  const test = d.calibrage;
  return (
    <div class="ecran" style="gap: 14px">
      {haut}
      <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px">
        <Surtitre couleur="#2F6E9E">{test ? `Séance test · ${nomExo(x)}` : nomExo(x)}</Surtitre>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">
          {texteSerie(film, e.exo) === 'À vide' ? 'Série à vide finie' : `Série ${texteSerie(film, e.exo)} finie`} · {charge(s.charge)} ·{' '}
          {texteCible(x.item.exo, s.cible)}
        </span>
      </div>
      <div style="background: #DCEEFB; border-radius: 28px; padding: 22px 20px; display: flex; flex-direction: column; gap: 6px">
        <h1 style="font-size: 28px; line-height: 1.2; color: #24364A">Tu aurais pu en faire combien de plus ?</h1>
        <span style="font-size: 15px; font-weight: 700; color: #3D5A73">Réponds au feeling. Pas de mauvaise réponse.</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 12px">
        {choix.map((c) => (
          <button
            key={c.r}
            onClick={() => aller(repondre(film, app, c.r))}
            style="min-height: 76px; border: none; border-radius: 24px; background: #FFFFFF; box-shadow: 0 4px 14px rgba(45,52,54,.08); display: flex; align-items: center; gap: 14px; padding: 0 20px; text-align: left"
          >
            <span
              style={`width: 48px; height: 48px; border-radius: 24px; background: ${c.fond}; color: ${c.c}; font-family: Fredoka, sans-serif; font-size: 20px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0`}
            >
              {c.badge}
            </span>
            <span style="display: flex; flex-direction: column; gap: 2px">
              <span style="font-size: 18px; font-weight: 800; color: #2D3436">{c.titre}</span>
              <span style="font-size: 14px; font-weight: 700; color: #4F5659">{c.sous}</span>
            </span>
          </button>
        ))}
      </div>
      <span style="margin-top: auto; text-align: center; font-size: 14px; font-weight: 700; color: #4F5659">
        L'app ajuste la charge de la série suivante.
      </span>
      {feuilleQuitter}
    </div>
  );
}

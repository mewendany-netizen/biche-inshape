/** Ma biche : son palier, ses semaines (maquette Biche). */
import { useState } from 'preact/hooks';
import { seancesFaites } from '../../moteur/etat';
import { biche } from '../../moteur/plan';
import { jourDeLaSemaine, lundiDe } from '../../moteur/rythme';
import { semaineReelle } from '../../moteur/semaine';
import { CARTE_LEGERE, Entete } from '../composants';
import { Etoile } from '../icones';
import { useCtx } from '../contexte';
import { Biche } from '../images';

function Surprise(p: { label: string; proche: boolean }) {
  return (
    <div
      aria-label={p.label}
      style={`width: 64px; height: 64px; margin: 4px; border-radius: 20px; border: 2px dashed ${p.proche ? '#A9D3B9' : '#E4E0DA'}; background: ${p.proche ? '#F1F8F3' : '#F6F4F1'}; display: flex; align-items: center; justify-content: center; font-family: Fredoka, sans-serif; font-size: 28px; font-weight: 600; color: ${p.proche ? '#1D5488' : '#5F676B'}`}
    >
      ?
    </div>
  );
}

export function BicheEcran() {
  const { app, aujourdhui, avantDepart } = useCtx();
  const b = avantDepart ? { palier: 1, eveillee: false } : biche(app, aujourdhui);
  const [vue, setVue] = useState(b.palier);
  const lundi = lundiDe(aujourdhui);
  const seanceCetteSemaine = seancesFaites(app, lundi).length > 0;
  const sr = avantDepart ? null : semaineReelle(app, aujourdhui);
  const dimanche = jourDeLaSemaine(aujourdhui) === 6;
  let phrase: string;
  if (b.palier >= 25) phrase = 'Elle est au sommet. Grâce à toi.';
  else if (avantDepart) phrase = 'Elle grandit dès ta première semaine.';
  else if (dimanche && seanceCetteSemaine && !sr?.reprise) phrase = "Aujourd'hui, elle a pris du muscle.";
  else if (seanceCetteSemaine && !sr?.reprise) phrase = 'Dimanche, elle prend encore du muscle.';
  else phrase = 'Une séance cette semaine, et dimanche elle grandit.';
  const evolution: number[] = [b.palier - 1, b.palier].filter((n) => n >= 1);
  const prochainEstDimanche = seanceCetteSemaine && !dimanche && b.palier < 25;
  return (
    <div class="ecran">
      <Entete titre="Ma biche" />
      <div class="defile">
        <div style="background: #E2F1E6; border-radius: 28px; padding: 16px 20px; display: flex; flex-direction: column; align-items: center; gap: 4px; position: relative; overflow: hidden">
          <Etoile haut={20} gauche={24} taille={16} couleur="#F7D46A" />
          <Etoile haut={70} droite={30} taille={11} couleur="#FFFFFF" />
          <Biche palier={vue} dort={vue === b.palier && !b.eveillee} taille={170} />
          <span style="font-family: Fredoka, sans-serif; font-size: 22px; font-weight: 600">Palier {vue} sur 25</span>
          <span style="font-size: 15px; font-weight: 700; color: #4F5659; text-align: center">
            {vue === b.palier ? phrase : `Semaine ${vue}, déjà atteinte.`}
          </span>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 14px 12px; display: flex; flex-direction: column; gap: 8px`}>
          <h2 style="margin-left: 6px; font-size: 18px">Son évolution</h2>
          <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; align-items: end">
            {evolution.map((n) => (
              <div key={n} style="display: flex; flex-direction: column; align-items: center; gap: 2px">
                <Biche palier={n} taille={72} />
                <span style={`font-size: 12px; font-weight: 800; color: ${n === b.palier ? '#2E6B45' : '#4F5659'}`}>Sem. {n}</span>
              </div>
            ))}
            {b.palier < 25 && (
              <div style="display: flex; flex-direction: column; align-items: center; gap: 2px">
                <Surprise label={`Semaine ${b.palier + 1}, surprise`} proche />
                <span style="font-size: 12px; font-weight: 800; color: #4F5659">{prochainEstDimanche ? 'Dimanche' : 'Bientôt'}</span>
              </div>
            )}
            {b.palier < 24 && (
              <div style="display: flex; flex-direction: column; align-items: center; gap: 2px">
                <Surprise label="Semaines suivantes, surprise" proche={false} />
                <span style="font-size: 12px; font-weight: 800; color: #4F5659">À venir</span>
              </div>
            )}
          </div>
        </div>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px`}>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <h2 style="font-size: 18px">Un palier par semaine</h2>
            <span style="font-size: 13px; font-weight: 700; color: #4F5659">dès 1 séance</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 6px">
            {Array.from({ length: 25 }, (_, k) => {
              const n = k + 1;
              const base =
                'height: 28px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; padding: 0';
              if (n > b.palier)
                return (
                  <div key={n} aria-label={`Semaine ${n}, pas encore atteinte`} style={`${base}; background: #EEEBE6; color: #5F676B`}>
                    {n}
                  </div>
                );
              const actuel = n === b.palier;
              return (
                <button
                  key={n}
                  aria-label={`Voir la biche de la semaine ${n}`}
                  aria-pressed={vue === n}
                  onClick={() => setVue(n)}
                  style={`${base}; ${actuel ? 'background: #FFFFFF; color: #2E6B45; border: 2px solid #2A72B5' : 'background: #2A72B5; color: #FFFFFF; border: none'}; ${vue === n && !actuel ? 'outline: 3px solid #8CC9A3' : ''}`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

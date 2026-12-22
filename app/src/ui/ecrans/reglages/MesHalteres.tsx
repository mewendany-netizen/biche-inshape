/** Mes haltères : les poids qui existent dans la salle. */
import { useState } from 'preact/hooks';
import { avecHalteres, listeHalteres } from '../../../moteur/materiel';
import { changerReglagesMateriel } from '../../../moteur/reglages';
import { kg } from '../../../moteur/textesCharges';
import { CARTE_LEGERE, Entete, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { lireKg } from '../../saisie';

const HALTERES_PROPOSES = [
  500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 12500, 13000, 14000, 15000, 16000,
  17500, 18000, 20000, 22500, 24000, 25000, 27500, 30000,
];

export function MesHalteres() {
  const { app, jourProgramme, maj } = useCtx();
  const [autre, setAutre] = useState('');
  const liste = listeHalteres(app.materiel);
  const tous = [...new Set([...HALTERES_PROPOSES, ...liste])].sort((a, b) => a - b);
  const changer = (l: number[]) => maj((a) => changerReglagesMateriel(a, avecHalteres(a.materiel, l), jourProgramme));
  const g = lireKg(autre, 60);
  return (
    <div class="ecran">
      <Entete titre="Mes haltères" />
      <span style="font-size: 15px; font-weight: 700; color: #4F5659; flex-shrink: 0">
        Touche les poids qui existent dans ta salle (un haltère). Un poids retiré n'est plus jamais proposé.
      </span>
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
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex. 7,5"
              value={autre}
              onInput={(ev) => setAutre((ev.currentTarget as HTMLInputElement).value)}
              aria-label="Autre poids en kilos"
            />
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

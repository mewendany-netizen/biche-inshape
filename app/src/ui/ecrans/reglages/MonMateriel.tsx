/** Mon matériel : barres et machines (onglet Semaine type, décision du 09/12). */
import { useState } from 'preact/hooks';
import { EXERCICES } from '../../../moteur/bibliotheque';
import {
  type Materiel,
  BARRE_DROITE_DEFAUT,
  BARRE_EZ_DEFAUT,
  MACHINE_PRESSE,
  VIDE_INCONNU,
  avecBarre,
  avecMachine,
  reglageMachine,
} from '../../../moteur/materiel';
import { changerReglagesMateriel } from '../../../moteur/reglages';
import { kg, kgSansUnite } from '../../../moteur/textesCharges';
import { CARTE_LEGERE, Entete, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { lireKg } from '../../saisie';

/** Les machines de la bibliothèque, avec les exercices qui s'en servent. */
export function machinesDeLaBibliotheque(): { id: string; exos: string[] }[] {
  const res = new Map<string, string[]>();
  for (const e of EXERCICES)
    if (e.equipement.type === 'machine') res.set(e.equipement.machine, [...(res.get(e.equipement.machine) ?? []), e.nom]);
  return [...res.entries()]
    .map(([id, exos]) => ({ id, exos }))
    .sort((a, b) => (a.id === MACHINE_PRESSE ? -1 : b.id === MACHINE_PRESSE ? 1 : a.exos[0]! < b.exos[0]! ? -1 : 1));
}

function ChampPoids(p: { label: string; valeur: number | null; inconnu: number; onChange: (g: number | null) => void }) {
  const [t, setT] = useState(p.valeur === null ? '' : kgSansUnite(p.valeur));
  const valider = () => {
    const g = lireKg(t);
    if (g !== null && t.trim() !== '') p.onChange(g);
    else setT(p.valeur === null ? '' : kgSansUnite(p.valeur));
  };
  return (
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span style="font-size: 14px; font-weight: 800; color: #4F5659">{p.label}</span>
      <div style="display: flex; gap: 8px; align-items: center">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`${p.label} en kilos`}
          placeholder={p.valeur === null ? '?' : ''}
          value={t}
          onInput={(ev) => setT((ev.currentTarget as HTMLInputElement).value)}
          onBlur={valider}
          onKeyDown={(ev) => ev.key === 'Enter' && (ev.currentTarget as HTMLInputElement).blur()}
        />
        <span style="font-size: 16px; font-weight: 800">kg</span>
        <button
          aria-pressed={p.valeur === null}
          onClick={() => {
            setT('');
            p.onChange(null);
          }}
          style={`height: 48px; padding: 0 10px; border: none; border-radius: 16px; background: ${p.valeur === null ? '#2A72B5' : '#F3F1EE'}; color: ${p.valeur === null ? '#FFFFFF' : '#4F5659'}; font-size: 13px; font-weight: 800; flex-shrink: 0`}
        >
          Je ne sais pas
        </button>
      </div>
      {p.valeur === null && (
        <span style="font-size: 13px; font-weight: 700; color: #4F5659">
          Je ne sais pas : l'app prend {kg(p.inconnu)}, pour monter doucement.
        </span>
      )}
    </div>
  );
}

export function MonMateriel() {
  const { app, jourProgramme, maj } = useCtx();
  const m = app.materiel;
  const changer = (n: Materiel) => maj((a) => changerReglagesMateriel(a, n, jourProgramme));
  return (
    <div class="ecran">
      <Entete titre="Mon matériel" />
      <span style="font-size: 15px; font-weight: 700; color: #4F5659; flex-shrink: 0">
        Modifiable à tout moment. Un changement compte dès la séance suivante.
      </span>
      <div class="defile">
        <Surtitre>Barres</Surtitre>
        <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px`}>
          <ChampPoids
            label={`Barre droite (${kgSansUnite(BARRE_DROITE_DEFAUT)} kg en général)`}
            valeur={m.barres.droite}
            inconnu={VIDE_INCONNU.barreDroite}
            onChange={(g) => changer(avecBarre(m, 'droite', g))}
          />
          <ChampPoids
            label={`Barre EZ (${kgSansUnite(BARRE_EZ_DEFAUT)} kg en général)`}
            valeur={m.barres.ez}
            inconnu={VIDE_INCONNU.barreEz}
            onChange={(g) => changer(avecBarre(m, 'ez', g))}
          />
        </div>
        <Surtitre style="margin-top: 6px">Machines</Surtitre>
        <span style="font-size: 13px; font-weight: 700; color: #4F5659">
          À crans : une pile de poids avec une goupille. À disques : on ajoute des disques de chaque côté. Changer le type relance la séance
          test de la machine.
        </span>
        {machinesDeLaBibliotheque().map((x) => {
          const r = reglageMachine(m, x.id);
          return (
            <div key={x.id} style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px`}>
              <span style="font-size: 16px; font-weight: 800">
                {x.id === MACHINE_PRESSE ? 'Presse' : x.exos.length > 3 ? `Poulie (${x.exos.length} exercices)` : x.exos.join(' · ')}
              </span>
              <div role="radiogroup" style="display: flex; gap: 6px">
                {(['crans', 'disques'] as const).map((t) => (
                  <button
                    key={t}
                    role="radio"
                    aria-checked={r.type === t}
                    onClick={() => r.type !== t && changer(avecMachine(m, x.id, { type: t, vide: r.vide }))}
                    style={`flex: 1; height: 44px; border: none; border-radius: 14px; background: ${r.type === t ? '#2A72B5' : '#F3F1EE'}; color: ${r.type === t ? '#FFFFFF' : '#4F5659'}; font-size: 15px; font-weight: 800`}
                  >
                    {t === 'crans' ? 'À crans' : 'À disques'}
                  </button>
                ))}
              </div>
              {r.type === 'disques' && (
                <ChampPoids
                  label={x.id === MACHINE_PRESSE ? 'Poids du chariot à vide' : 'Poids à vide (levier)'}
                  valeur={r.vide}
                  inconnu={x.id === MACHINE_PRESSE ? VIDE_INCONNU.presse : VIDE_INCONNU.autreMachine}
                  onChange={(g) => changer(avecMachine(m, x.id, { type: 'disques', vide: g }))}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

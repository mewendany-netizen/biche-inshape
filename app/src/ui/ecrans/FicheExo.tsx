/** La fiche d'un exercice (maquette FicheExo). */
import { exercice, regle } from '../../moteur/bibliotheque';
import { precedente, suivante } from '../../moteur/charges';
import { reglageMachine, type Materiel } from '../../moteur/materiel';
import { nouvelEtat, type EtatExo, type RegleExo } from '../../moteur/progression';
import { corrigerChargeExo, jeNaiPasPlusFin } from '../../moteur/reglages';
import { elleExisteFinalement, pasDisponible } from '../../moteur/remplacement';
import { semaineReelle } from '../../moteur/semaine';
import { texteCharge, texteProchaineHausse } from '../../moteur/textesCharges';
import { BoutonPrincipal, CARTE_LEGERE, Entete, LienDiscret, Surtitre } from '../composants';
import { useCtx } from '../contexte';
import { minSec } from '../dates';
import { detail } from '../donnees/details';
import { Dessin, ZoneDessin, consignes } from '../images';
import { NOM_MUSCLE } from '../textes';

export function etatDe(etats: Record<string, EtatExo>, r: RegleExo, m: Materiel): EtatExo {
  return etats[r.id] ?? nouvelEtat(r, m);
}

export function FicheExo(p: { exo: string }) {
  const { app, jourProgramme, maj, aller } = useCtx();
  const e = exercice(p.exo);
  const r = regle(p.exo, semaineReelle(app, jourProgramme).semaineProgramme);
  const et = etatDe(app.etats, r, app.materiel);
  const m = app.materiel;
  const moins = precedente(et.charge, r.equipement, m);
  const plus = suivante(et.charge, r.equipement, m);
  const indispo = app.indisponibles.includes(p.exo);
  const cs = consignes(e.illustration);
  const machine = e.equipement.type === 'machine' ? reglageMachine(m, e.equipement.machine) : null;
  const suffixe =
    r.equipement.type === 'halteres' || (r.equipement.type === 'corps' && r.equipement.lestInitial)
      ? ' Haltères de ta salle : Réglages.'
      : r.equipement.type === 'barre' || machine?.type === 'disques'
        ? ' Disques de ta salle : Réglages.'
        : '';
  const fourchette = e.unite === 'secondes' ? `${e.bas} à ${e.haut} s` : `${e.bas} à ${e.haut} répétitions`;
  return (
    <div class="ecran" style="padding-top: calc(24px + env(safe-area-inset-top)); padding-bottom: calc(10px + env(safe-area-inset-bottom))">
      <Entete titre={e.nom} taille={e.nom.length > 22 ? 22 : 28} />
      <div class="defile">
        <div style="position: relative">
          <ZoneDessin id={e.illustration} hauteur={220} />
        </div>
        <ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px">
          {cs.map((c, k) => (
            <li key={k} style={`display: flex; align-items: center; gap: 10px; font-size: ${k === 0 ? 17 : 16}px; font-weight: ${k === 0 ? 800 : 700}; ${k === 0 ? 'color: #1D5488' : ''}`}>
              <span style={`width: 10px; height: 10px; border-radius: 5px; background: ${['#2A72B5', '#9CC3E2', '#F7D46A'][k]}; flex-shrink: 0`} />
              {c}
            </li>
          ))}
        </ul>
        <details style={`${CARTE_LEGERE}; padding: 14px 16px`}>
          <summary style="font-size: 16px; font-weight: 800; color: #2E6B45; cursor: pointer">i · Plus de détails</summary>
          <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px">
            <div style="background: #DCEEFB; border-radius: 16px; height: 110px; position: relative">
              <Dessin id={e.illustration} pose={0} mini label="Position de départ" />
              <span style="position: absolute; bottom: 6px; left: 8px; font-size: 11px; font-weight: 800; color: #24577E">Départ</span>
            </div>
            <div style="background: #DCEEFB; border-radius: 16px; height: 110px; position: relative">
              <Dessin id={e.illustration} pose={1} mini label="Position d'arrivée" />
              <span style="position: absolute; bottom: 6px; left: 8px; font-size: 11px; font-weight: 800; color: #24577E">Arrivée</span>
            </div>
          </div>
          <p style="margin: 10px 0 0; font-size: 16px; font-weight: 700; line-height: 1.45; color: #2D3436">{detail(e.id)}</p>
          <ul style="margin: 10px 0 0; padding-left: 20px; font-size: 15px; font-weight: 600; line-height: 1.45; color: #4F5659">
            <li>
              {e.series[0] === e.series[1] ? e.series[0] : `${e.series[0]} à ${e.series[1]}`} séries de {fourchette}
              {e.cote === 'jambe' ? ' par jambe' : e.cote === 'bras' ? ' par bras' : e.cote === 'cote' ? ' par côté' : ''}, repos {minSec(e.repos)}.
            </li>
            <li>Muscles : {e.muscles.map((x) => NOM_MUSCLE[x].toLowerCase()).join(', ')}.</li>
            {e.incontournable && <li>Incontournable ⭐ : il reste dans le programme.</li>}
            <li>Souffle pendant l'effort. Douleur articulaire : arrête et remplace l'exercice.</li>
          </ul>
        </details>
        {machine && e.equipement.type === 'machine' && (
          <button onClick={() => aller({ nom: 'materiel' })} style={`${CARTE_LEGERE}; border: none; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; color: #2D3436`}>
            <span style="font-size: 16px; font-weight: 800">Ma machine</span>
            <span style="font-size: 15px; font-weight: 700; color: #4F5659">{machine.type === 'crans' ? 'à crans' : 'à disques'} ›</span>
          </button>
        )}
        {!indispo && (
          <div style={`${CARTE_LEGERE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px`}>
            <Surtitre couleur="#5F676B">Ma charge</Surtitre>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
              <button
                aria-label="Baisser la charge"
                disabled={moins === null}
                onClick={() => moins && maj((a) => corrigerChargeExo(a, p.exo, moins, jourProgramme))}
                style="width: 52px; height: 52px; border: none; border-radius: 26px; background: #F3F1EE; font-size: 26px; font-weight: 800; color: #2D3436; flex-shrink: 0; padding: 0"
              >
                −
              </button>
              <span style={`font-family: Fredoka, sans-serif; font-size: ${texteCharge(et.charge, m).length > 12 ? 20 : 30}px; font-weight: 600; text-align: center`}>{texteCharge(et.charge, m)}</span>
              <button
                aria-label="Monter la charge"
                disabled={plus === null}
                onClick={() => plus && maj((a) => corrigerChargeExo(a, p.exo, plus, jourProgramme))}
                style="width: 52px; height: 52px; border: none; border-radius: 26px; background: #E2F1E6; font-size: 26px; font-weight: 800; color: #2E6B45; flex-shrink: 0; padding: 0"
              >
                +
              </button>
            </div>
            <span style="font-size: 13px; font-weight: 700; color: #4F5659">
              {texteProchaineHausse(r, et, m)}
              {suffixe}
            </span>
            {r.equipement.type === 'elastique' && (
              <label style="display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 700">
                <input type="checkbox" checked={et.pasPlusFin} onChange={(ev) => maj((a) => jeNaiPasPlusFin(a, (ev.currentTarget as HTMLInputElement).checked, jourProgramme))} style="width: 22px; height: 22px" />
                Je n'ai pas d'élastique plus fin
              </label>
            )}
          </div>
        )}
        {indispo ? (
          <div style="background: #FFF1C9; border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px">
            <span style="font-size: 16px; font-weight: 800; color: #4A3A00">Indisponible dans ta salle : il n'est plus proposé.</span>
            <BoutonPrincipal onClick={() => maj((a) => elleExisteFinalement(a, p.exo))} style="height: 52px; font-size: 17px">
              Elle existe finalement
            </BoutonPrincipal>
          </div>
        ) : (
          <LienDiscret onClick={() => maj((a) => pasDisponible(a, p.exo))}>Pas disponible dans ma salle</LienDiscret>
        )}
      </div>
    </div>
  );
}

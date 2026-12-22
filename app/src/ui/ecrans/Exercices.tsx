/** Exercices : ses exercices en premier, puis la bibliothèque, puis « Indisponibles ». Fiche de l'exo. */
import { useState } from 'preact/hooks';
import { corrigerChargeExo, elleExisteFinalement, jeNaiPasPlusFin, pasDisponible } from '../../moteur/actions';
import { seancesDeLaSemaine, semaineReelle } from '../../moteur/app';
import { EXERCICES, type Exercice, type Zone, PRIORITE_ZONES, exercice, regle } from '../../moteur/bibliotheque';
import { categoriePas, precedente, suivante } from '../../moteur/charges';
import { texteCharge } from '../../moteur/textesCharges';
import { reglageMachine } from '../../moteur/materiel';
import { type EtatExo, type RegleExo, nouvelEtat } from '../../moteur/progression';
import type { Materiel } from '../../moteur/materiel';
import { detail } from '../donnees/details';
import { BarreOnglets, BoutonPrincipal, CARTE_LEGERE, Entete, Icone, LienDiscret, Surtitre } from '../composants';
import { useCtx } from '../contexte';
import { Dessin, ZoneDessin, consignes } from '../images';
import { NOM_MUSCLE, NOM_ZONE_COURT } from '../logique';
import { minSec } from '../dates';

const COULEUR_ZONE: Record<Zone, { fond: string; texte: string }> = {
  fessiers: { fond: '#E2F1E6', texte: '#2E6B45' },
  bras: { fond: '#FFF1C9', texte: '#6B4E00' },
  dos: { fond: '#DCEEFB', texte: '#24577E' },
  epaules: { fond: '#E2F1E6', texte: '#2E6B45' },
  abdos: { fond: '#FFF1C9', texte: '#6B4E00' },
  pecs: { fond: '#DCEEFB', texte: '#24577E' },
};

function sansAccents(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function etatDe(etats: Record<string, EtatExo>, r: RegleExo, m: Materiel): EtatExo {
  return etats[r.id] ?? nouvelEtat(r, m);
}

function Ligne(p: { e: Exercice; meta: string; onClick: () => void; grise?: boolean }) {
  return (
    <button
      onClick={p.onClick}
      style={`border: none; text-align: left; color: #2D3436; background: #FFFFFF; border-radius: 20px; padding: 8px 12px 8px 8px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 8px rgba(45,52,54,.05); opacity: ${p.grise ? 0.65 : 1}`}
    >
      <span style={`width: 52px; height: 52px; border-radius: 16px; background: ${COULEUR_ZONE[p.e.zone].fond}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden`}>
        <Dessin id={p.e.illustration} pose={1} mini label="" />
      </span>
      <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px">
        <span style="font-size: 16px; font-weight: 800">{p.e.nom}</span>
        <span style="font-size: 13px; font-weight: 700; color: #5F676B">{p.meta}</span>
      </span>
      <Icone nom="droite" taille={18} couleur="#5F676B" epaisseur={2.4} />
    </button>
  );
}

export function Exercices() {
  const { app, jourProgramme, aller } = useCtx();
  const [texte, setTexte] = useState('');
  const [zone, setZone] = useState<Zone | null>(null);
  const duPlan = new Set<string>();
  try {
    for (const s of seancesDeLaSemaine(app, jourProgramme)) for (const b of s.blocs) for (const i of b.items) duPlan.add(i.exo);
  } catch {
    // avant le départ : rien de prévu
  }
  const q = sansAccents(texte.trim());
  const filtre = (e: Exercice) => (zone === null || e.zone === zone) && (q === '' || sansAccents(e.nom).includes(q));
  const indispo = new Set(app.indisponibles);
  const ordre = (a: Exercice, b: Exercice) => PRIORITE_ZONES.indexOf(a.zone) - PRIORITE_ZONES.indexOf(b.zone);
  const miens = EXERCICES.filter((e) => !indispo.has(e.id) && (app.etats[e.id] !== undefined || duPlan.has(e.id))).filter(filtre).sort(ordre);
  const autres = EXERCICES.filter((e) => !indispo.has(e.id) && app.etats[e.id] === undefined && !duPlan.has(e.id)).filter(filtre).sort(ordre);
  const indisponibles = EXERCICES.filter((e) => indispo.has(e.id)).filter(filtre);
  const meta = (e: Exercice) => {
    const et = app.etats[e.id];
    const z = NOM_ZONE_COURT[e.zone];
    if (!et || et.phase.nom === 'calibrage') return `${z} · séance test à faire`;
    return `${z} · ${texteCharge(et.charge, app.materiel)}`;
  };
  return (
    <div class="ecran">
      <div style="display: flex; flex-direction: column; gap: 2px; flex-shrink: 0">
        <h1 style="font-size: 30px">Exercices</h1>
        <span style="font-size: 14px; font-weight: 700; color: #5F676B">{EXERCICES.length} exercices · les tiens en premier</span>
      </div>
      <label style="height: 48px; border-radius: 24px; background: #FFFFFF; box-shadow: 0 2px 8px rgba(45,52,54,.06); display: flex; align-items: center; gap: 10px; padding: 0 16px; flex-shrink: 0">
        <Icone nom="loupe" taille={20} couleur="#5F676B" epaisseur={2.2} />
        <span class="visuellement-cache">Rechercher un exercice</span>
        <input
          type="search"
          placeholder="Rechercher"
          value={texte}
          onInput={(ev) => setTexte((ev.currentTarget as HTMLInputElement).value)}
          style="flex: 1; border: none; outline: none; background: transparent; font-size: 16px; font-weight: 700; color: #2D3436; padding: 0"
        />
      </label>
      <div style="display: flex; gap: 8px; overflow-x: auto; flex-shrink: 0; margin: 0 -16px; padding: 0 16px; scrollbar-width: none">
        {[null, ...PRIORITE_ZONES].map((z) => {
          const actif = zone === z;
          const c = z ? COULEUR_ZONE[z] : { fond: '#F3F1EE', texte: '#4F5659' };
          return (
            <button
              key={z ?? 'tous'}
              aria-pressed={actif}
              onClick={() => setZone(z)}
              style={`height: 40px; padding: 0 14px; border: none; border-radius: 20px; background: ${actif ? '#2A72B5' : c.fond}; color: ${actif ? '#FFFFFF' : c.texte}; font-size: 14px; font-weight: 800; flex-shrink: 0`}
            >
              {z ? NOM_ZONE_COURT[z] : 'Tous'}
            </button>
          );
        })}
      </div>
      <div class="defile" style="gap: 8px">
        {miens.length > 0 && <Surtitre>Mes exercices</Surtitre>}
        {miens.map((e) => (
          <Ligne key={e.id} e={e} meta={meta(e)} onClick={() => aller({ nom: 'fiche', exo: e.id })} />
        ))}
        {autres.length > 0 && <Surtitre style="margin-top: 6px">La bibliothèque</Surtitre>}
        {autres.map((e) => (
          <Ligne key={e.id} e={e} meta={NOM_ZONE_COURT[e.zone]} onClick={() => aller({ nom: 'fiche', exo: e.id })} />
        ))}
        {indisponibles.length > 0 && <Surtitre style="margin-top: 6px">Indisponibles</Surtitre>}
        {indisponibles.map((e) => (
          <Ligne key={e.id} e={e} meta="Pas dans ta salle" grise onClick={() => aller({ nom: 'fiche', exo: e.id })} />
        ))}
        {miens.length + autres.length + indisponibles.length === 0 && <span style="font-size: 15px; font-weight: 700; color: #4F5659">Aucun exercice ne correspond.</span>}
      </div>
      <BarreOnglets actif="exercices" />
    </div>
  );
}

/** « Prochaine hausse : 2 × 7 kg, après 15 répétitions. » (règle « Hausse de charge »). */
export function texteProchaineHausse(r: RegleExo, e: EtatExo, m: Materiel): string {
  if (e.phase.nom === 'calibrage') return 'Séance test à sa prochaine apparition : la charge se calibre toute seule.';
  if (r.equipement.type === 'elastique') return e.pasPlusFin ? "Tu n'as pas d'élastique plus fin : les répétitions montent." : `Élastique plus fin quand tu fais 3 × ${r.haut}.`;
  const n = suivante(e.charge, r.equipement, m);
  if (n === null) return r.equipement.type === 'halteres' ? 'Tu es au plus lourd de « Mes haltères ». Ajoute des poids dans Réglages.' : 'Charge la plus lourde possible : les répétitions montent.';
  const t = texteCharge(n, m);
  if (r.unite === 'secondes') return `Prochaine étape : ${t}, quand tu tiens ${r.haut} s.`;
  if (e.phase.nom === 'montee' || e.phase.nom === 'retour') return `Montée en cours vers ${texteCharge(e.phase.nouvelle, m)}, série par série.`;
  const cat = categoriePas(e.charge, n, m);
  if (cat === 'gros') return `Prochaine hausse : ${t}, après ${r.haut} répétitions, série par série.`;
  if (cat === 'moyen') return `Prochaine hausse : ${t}, après ${r.haut + (r.depassementLarge ? 5 : 3)} répétitions.`;
  return `Prochaine hausse : ${t}, après ${r.haut} répétitions.`;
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


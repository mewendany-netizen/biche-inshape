/** Exercices : les siens en premier, puis la bibliothèque, puis « Indisponibles » (maquette Exercices). */
import { useState } from 'preact/hooks';
import { type Exercice, ZONES, type Zone } from '../../moteur/bibliotheque';
import { EXERCICES } from '../../moteur/exercices';
import { seancesDeLaSemaine } from '../../moteur/semaine';
import { texteCharge } from '../../moteur/textesCharges';
import { BarreOnglets, Surtitre } from '../composants';
import { Icone } from '../icones';
import { useCtx } from '../contexte';
import { Dessin } from '../images';
import { NOM_ZONE_COURT } from '../textes';

const COULEUR_ZONE: Record<Zone, { fond: string; texte: string }> = {
  fessiers: { fond: '#E2F1E6', texte: '#2E6B45' },
  bras: { fond: '#FFF1C9', texte: '#6B4E00' },
  dos: { fond: '#DCEEFB', texte: '#24577E' },
  epaules: { fond: '#E2F1E6', texte: '#2E6B45' },
  abdos: { fond: '#FFF1C9', texte: '#6B4E00' },
  pecs: { fond: '#DCEEFB', texte: '#24577E' },
  jambes: { fond: '#E2F1E6', texte: '#2E6B45' },
};

function sansAccents(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function Ligne(p: { e: Exercice; meta: string; onClick: () => void; grise?: boolean }) {
  return (
    <button
      onClick={p.onClick}
      style={`border: none; text-align: left; color: #2D3436; background: #FFFFFF; border-radius: 20px; padding: 8px 12px 8px 8px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 8px rgba(45,52,54,.05); opacity: ${p.grise ? 0.65 : 1}`}
    >
      <span
        style={`width: 52px; height: 52px; border-radius: 16px; background: ${COULEUR_ZONE[p.e.zone].fond}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden`}
      >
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
  const ordre = (a: Exercice, b: Exercice) => ZONES.indexOf(a.zone) - ZONES.indexOf(b.zone);
  const miens = EXERCICES.filter((e) => !indispo.has(e.id) && (app.etats[e.id] !== undefined || duPlan.has(e.id)))
    .filter(filtre)
    .sort(ordre);
  const autres = EXERCICES.filter((e) => !indispo.has(e.id) && app.etats[e.id] === undefined && !duPlan.has(e.id))
    .filter(filtre)
    .sort(ordre);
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
        {[null, ...ZONES].map((z) => {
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
        {miens.length + autres.length + indisponibles.length === 0 && (
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">Aucun exercice ne correspond.</span>
        )}
      </div>
      <BarreOnglets actif="exercices" />
    </div>
  );
}

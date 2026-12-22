/** Notes : poids et courbe, notes libres (maquette Notes). */
import { useState } from 'preact/hooks';
import { ajouterNote, ajouterPoids, modifierNote } from '../../moteur/actions';
import { kg } from '../../moteur/textesCharges';
import { BarreOnglets, BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Entete, Feuille, Surtitre } from '../composants';
import { useCtx } from '../contexte';
import { jourEtMois, jourMois } from '../dates';

/** « 45,2 » → 45200 g ; `null` si ce n'est pas un poids plausible. */
export function lirePoids(t: string): number | null {
  const n = Number(t.trim().replace(',', '.').replace(/\s*kg$/i, ''));
  if (!Number.isFinite(n) || n < 20 || n > 300) return null;
  return Math.round(n * 10) * 100;
}

function poidsTexte(g: number): string {
  return kg(Math.round(g / 100) * 100);
}

function Courbe(p: { points: { date: string; g: number }[] }) {
  const pts = p.points.slice(-12);
  const W = 310;
  const H = 140;
  const x0 = 24;
  const x1 = 296;
  if (pts.length === 0) return null;
  const vals = pts.map((x) => x.g);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  if (max - min < 600) {
    const m = (max + min) / 2;
    min = m - 300;
    max = m + 300;
  }
  const y = (g: number) => 110 - ((g - min) / (max - min)) * 80;
  const x = (k: number) => (pts.length === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * k) / (pts.length - 1));
  const label = `Courbe du poids : ${pts.map((q) => `${poidsTexte(q.g)} le ${jourEtMois(q.date)}`).join(', ')}`;
  const etiquettes = pts.length <= 3 ? pts.map((_, k) => k) : [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
  const dec = (g: number) => (Math.round(g / 100) / 10).toFixed(1).replace('.', ',');
  return (
    <svg role="img" aria-label={label} width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      <path d="M24 30H300M24 70H300M24 110H300" stroke="#EEEBE6" stroke-width="1.5" />
      <text x="0" y="34" font-size="11" fill="#5F676B" font-family="Nunito, sans-serif" font-weight="700">
        {dec(max)}
      </text>
      <text x="0" y="114" font-size="11" fill="#5F676B" font-family="Nunito, sans-serif" font-weight="700">
        {dec(min)}
      </text>
      <polyline points={pts.map((q, k) => `${x(k)},${y(q.g)}`).join(' ')} fill="none" stroke="#2A72B5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
      {pts.map((q, k) => (
        <circle key={k} cx={x(k)} cy={y(q.g)} r="5" fill="#2A72B5" stroke="#FFFFFF" stroke-width="2" />
      ))}
      {etiquettes.map((k, i) => {
        const q = pts[k];
        if (!q) return null;
        return (
          <text key={k} x={x(k)} y="134" font-size="11" fill="#5F676B" font-family="Nunito, sans-serif" font-weight="700" text-anchor="middle">
            {i === 0 ? jourEtMois(q.date) : String(Number(q.date.slice(8)))}
          </text>
        );
      })}
    </svg>
  );
}

export function Notes() {
  const { app, aujourdhui, maj, aller } = useCtx();
  const [ajout, setAjout] = useState(false);
  const [saisie, setSaisie] = useState('');
  const dernier = app.poids[app.poids.length - 1];
  const g = lirePoids(saisie);
  return (
    <div class="ecran" style="gap: 14px">
      <h1 style="font-size: 30px; flex-shrink: 0">Notes</h1>
      <div class="defile" style="gap: 14px">
        <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 8px`}>
          <div style="display: flex; justify-content: space-between; align-items: baseline">
            <Surtitre>Mon poids</Surtitre>
            <span style="font-family: Fredoka, sans-serif; font-size: 28px; font-weight: 600">{dernier ? poidsTexte(dernier.g) : '—'}</span>
          </div>
          {app.poids.length > 0 ? <Courbe points={app.poids} /> : <span style="font-size: 14px; font-weight: 700; color: #4F5659">Ajoute ton poids quand tu veux : la courbe apparaît ici.</span>}
          <BoutonSecondaire onClick={() => setAjout(true)} style="height: 48px">
            + Ajouter un poids
          </BoutonSecondaire>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <Surtitre>Mes notes</Surtitre>
          <button aria-label="Nouvelle note" onClick={() => aller({ nom: 'note', id: null })} style="width: 44px; height: 44px; border: none; border-radius: 22px; background: #2A72B5; color: #FFFFFF; font-size: 26px; font-weight: 800; padding: 0">
            +
          </button>
        </div>
        {app.notes.length === 0 && <span style="font-size: 15px; font-weight: 700; color: #4F5659">Forme, douleur, réglage d'une machine… tout ce que tu veux retenir.</span>}
        {app.notes.map((n) => (
          <button key={n.id} onClick={() => aller({ nom: 'note', id: n.id })} style={`${CARTE_LEGERE}; border: none; text-align: left; color: #2D3436; padding: 12px 16px; display: flex; flex-direction: column; gap: 2px`}>
            <span style="font-size: 13px; font-weight: 800; color: #5F676B">{jourMois(n.date)}</span>
            <span style="font-size: 15px; font-weight: 700; white-space: pre-wrap; overflow-wrap: anywhere">{n.texte}</span>
          </button>
        ))}
      </div>
      <BarreOnglets actif="notes" />
      {ajout && (
        <Feuille label="Ajouter un poids" onFermer={() => setAjout(false)}>
          <h2 style="font-size: 24px">Mon poids aujourd'hui</h2>
          <label style="display: flex; align-items: center; gap: 10px">
            <span class="visuellement-cache">Poids en kilos</span>
            <input type="text" inputMode="decimal" autoFocus placeholder="45,2" value={saisie} onInput={(ev) => setSaisie((ev.currentTarget as HTMLInputElement).value)} />
            <span style="font-size: 18px; font-weight: 800">kg</span>
          </label>
          <BoutonPrincipal
            disabled={g === null}
            onClick={() => {
              if (g === null) return;
              maj((a) => ajouterPoids(a, aujourdhui, g));
              setSaisie('');
              setAjout(false);
            }}
          >
            Valider
          </BoutonPrincipal>
        </Feuille>
      )}
    </div>
  );
}

export function Note(p: { id: number | null }) {
  const { app, aujourdhui, maj, retour } = useCtx();
  const note = p.id === null ? null : app.notes.find((n) => n.id === p.id) ?? null;
  const [texte, setTexte] = useState(note?.texte ?? '');
  const [supprimer, setSupprimer] = useState(false);
  return (
    <div class="ecran" style="gap: 14px">
      <Entete titre={note ? jourMois(note.date) : 'Nouvelle note'} />
      <label style="display: flex; flex-direction: column; gap: 6px">
        <span class="visuellement-cache">Texte de la note</span>
        <textarea autoFocus value={texte} placeholder="Forme, douleur, réglage d'une machine…" onInput={(ev) => setTexte((ev.currentTarget as HTMLTextAreaElement).value)} />
      </label>
      <BoutonPrincipal
        disabled={texte.trim() === ''}
        onClick={() => {
          maj((a) => (note ? modifierNote(a, note.id, texte) : ajouterNote(a, aujourdhui, texte)));
          retour();
        }}
      >
        Enregistrer
      </BoutonPrincipal>
      {note && (
        <button onClick={() => setSupprimer(true)} style="align-self: center; min-height: 44px; border: none; background: none; color: #B3261E; font-size: 15px; font-weight: 800">
          Supprimer la note
        </button>
      )}
      {supprimer && note && (
        <Feuille label="Supprimer la note" onFermer={() => setSupprimer(false)}>
          <h2 style="font-size: 24px">Supprimer cette note ?</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">Elle disparaît pour de bon.</span>
          <div style="display: flex; gap: 10px; align-items: center">
            <BoutonSecondaire onClick={() => setSupprimer(false)} style="flex: 1">
              Garder
            </BoutonSecondaire>
            <BoutonPrincipal
              style="flex: 1; background: #B3261E; box-shadow: 0 6px 0 #7E1A15"
              onClick={() => {
                maj((a) => modifierNote(a, note.id, ''));
                retour();
              }}
            >
              Supprimer
            </BoutonPrincipal>
          </div>
        </Feuille>
      )}
    </div>
  );
}

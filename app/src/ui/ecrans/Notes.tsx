/** Notes : poids et courbe, liste des notes (maquette Notes). */
import { useState } from 'preact/hooks';
import { ajouterPoids } from '../../moteur/notes';
import { BarreOnglets, BoutonPrincipal, BoutonSecondaire, CARTE_LEGERE, Feuille, Surtitre } from '../composants';
import { useCtx } from '../contexte';
import { Courbe, poidsTexte } from '../CourbePoids';
import { jourMois } from '../dates';
import { lirePoids } from '../saisie';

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
          {app.poids.length > 0 ? (
            <Courbe points={app.poids} />
          ) : (
            <span style="font-size: 14px; font-weight: 700; color: #4F5659">Ajoute ton poids quand tu veux : la courbe apparaît ici.</span>
          )}
          <BoutonSecondaire onClick={() => setAjout(true)} style="height: 48px">
            + Ajouter un poids
          </BoutonSecondaire>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <Surtitre>Mes notes</Surtitre>
          <button
            aria-label="Nouvelle note"
            onClick={() => aller({ nom: 'note', id: null })}
            style="width: 44px; height: 44px; border: none; border-radius: 22px; background: #2A72B5; color: #FFFFFF; font-size: 26px; font-weight: 800; padding: 0"
          >
            +
          </button>
        </div>
        {app.notes.length === 0 && (
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">
            Forme, douleur, réglage d'une machine… tout ce que tu veux retenir.
          </span>
        )}
        {app.notes.map((n) => (
          <button
            key={n.id}
            onClick={() => aller({ nom: 'note', id: n.id })}
            style={`${CARTE_LEGERE}; border: none; text-align: left; color: #2D3436; padding: 12px 16px; display: flex; flex-direction: column; gap: 2px`}
          >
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
            <input
              type="text"
              inputMode="decimal"
              autoFocus
              placeholder="55,5"
              value={saisie}
              onInput={(ev) => setSaisie((ev.currentTarget as HTMLInputElement).value)}
            />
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

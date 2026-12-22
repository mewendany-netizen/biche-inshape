/** Écrire, modifier ou supprimer une note. */
import { useState } from 'preact/hooks';
import { ajouterNote, modifierNote } from '../../moteur/notes';
import { BoutonPrincipal, BoutonSecondaire, Entete, Feuille } from '../composants';
import { useCtx } from '../contexte';
import { jourMois } from '../dates';

export function Note(p: { id: number | null }) {
  const { app, aujourdhui, maj, retour } = useCtx();
  const note = p.id === null ? null : (app.notes.find((n) => n.id === p.id) ?? null);
  const [texte, setTexte] = useState(note?.texte ?? '');
  const [supprimer, setSupprimer] = useState(false);
  return (
    <div class="ecran" style="gap: 14px">
      <Entete titre={note ? jourMois(note.date) : 'Nouvelle note'} />
      <label style="display: flex; flex-direction: column; gap: 6px">
        <span class="visuellement-cache">Texte de la note</span>
        <textarea
          autoFocus
          value={texte}
          placeholder="Forme, douleur, réglage d'une machine…"
          onInput={(ev) => setTexte((ev.currentTarget as HTMLTextAreaElement).value)}
        />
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
        <button
          onClick={() => setSupprimer(true)}
          style="align-self: center; min-height: 44px; border: none; background: none; color: #B3261E; font-size: 15px; font-weight: 800"
        >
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

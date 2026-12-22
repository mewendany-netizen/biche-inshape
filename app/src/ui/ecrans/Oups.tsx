import { BoutonPrincipal } from '../composants';

/** Données illisibles : rien n'est effacé, on peut importer une copie. */
export function Oups(p: { message: string; onImporter: (texte: string) => void }) {
  return (
    <div class="ecran" style="gap: 16px">
      <h1 style="font-size: 28px">Oups</h1>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Les données de l'app n'ont pas pu être lues :</span>
      <div style="background: #FFF1C9; border-radius: 20px; padding: 14px 16px; font-size: 15px; font-weight: 700; color: #4A3A00">
        {p.message}
      </div>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Rien n'est effacé. Tu peux importer ta dernière sauvegarde.</span>
      <label style="margin-top: auto">
        <span class="visuellement-cache">Choisir le fichier de sauvegarde</span>
        <input
          type="file"
          accept="application/json,.json"
          style="display: none"
          onChange={(ev) => {
            const f = (ev.currentTarget as HTMLInputElement).files?.[0];
            if (f) void f.text().then(p.onImporter);
          }}
        />
        <BoutonPrincipal
          onClick={() => (document.querySelector('input[type=file]') as HTMLInputElement | null)?.click()}
          style="width: 100%"
        >
          Importer une sauvegarde
        </BoutonPrincipal>
      </label>
    </div>
  );
}

import hooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/** Une partie de l'app n'importe jamais ces dossiers (voir ../ARCHITECTURE.md : ui → stockage → moteur). */
const interdit = (dossiers, raison) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: dossiers.map((d) => `**/${d}/**`), message: raison }] }],
});

export default tseslint.config(
  { ignores: ['dist', 'public', 'node_modules', 'captures/donnees', 'captures/resultats', 'src/ui/silhouettes.ts'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      eqeqeq: 'error',
      'no-console': 'error',
    },
  },
  { files: ['src/moteur/**'], rules: interdit(['ui', 'stockage'], 'Le moteur ne connaît ni les écrans ni le téléphone.') },
  { files: ['src/stockage/**'], rules: interdit(['ui'], 'Le stockage ne connaît pas les écrans.') },
  { files: ['src/ui/*.{ts,tsx}'], ignores: ['src/ui/App.tsx'], rules: interdit(['ecrans'], 'Seul App.tsx ouvre les écrans.') },
  {
    files: ['src/ui/ecrans/*.tsx'],
    rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['./*'], message: "Un écran n'importe pas un autre écran." }] }] },
  },
  // Un fichier = une responsabilité : au-delà, il faut découper. Les données (bibliothèque, textes) sont longues par nature.
  {
    files: ['src/**'],
    ignores: ['src/moteur/progression.ts', 'src/ui/donnees/**'],
    rules: { 'max-lines': ['error', { max: 320, skipBlankLines: true, skipComments: true }] },
  },
  { files: ['scripts/**', 'captures/**'], rules: { 'no-console': 'off' } },
  { files: ['e2e/dessins.spec.ts'], rules: { '@typescript-eslint/no-explicit-any': 'off' } }, // les dessins sont en JavaScript
);

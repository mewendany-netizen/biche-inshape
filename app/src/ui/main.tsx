/** Point d'entrée de l'app. Les polices sont dans l'app (elles marchent sans réseau). */
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './style.css';
import { render } from 'preact';
import { App } from './App';

const racine = document.getElementById('app');
if (racine) render(<App />, racine);

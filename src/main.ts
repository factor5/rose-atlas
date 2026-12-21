import { mount } from 'svelte';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/great-vibes/400.css';
import './app.css';
import App from './App.svelte';
import { applyThemeChoice, loadThemeChoice } from './lib/theme';

applyThemeChoice(loadThemeChoice());

export default mount(App, { target: document.getElementById('app')! });

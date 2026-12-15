import './styles/tokens.css';
import './styles/ui.css';
import './styles/anim.css';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { installGuards } from './lib/protect.js';
import { initPWA } from './lib/pwa.js';
import { bootGame } from './store/play.js';

installGuards();
try { bootGame(); } catch (e) { console.error(e); }
initPWA();

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

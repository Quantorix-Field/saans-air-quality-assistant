import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/controls.css';
import './styles/blocks.css';
import './styles/pages.css';
import './styles/motion.css';
import './styles/forms.css';
import './styles/today.css';
import './styles/tabs.css';
import './styles/plan.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { loadPreferences, applyPreferences } from './features/preferences/prefs.js';
import { App } from './app/App.js';

try {
  const prefs = loadPreferences();
  applyPreferences(prefs);
} catch {
  // Fall back to defaults silently
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

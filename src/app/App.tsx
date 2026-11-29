import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './AppLayout.js';
import { Shell } from './Shell.js';
import { AppStateProvider } from './AppState.js';
import { AskRoute } from './AskRoute.js';
import { Landing } from '../features/landing/Landing.js';
import { Estimate } from '../features/estimate/Estimate.js';
import { Greener } from '../features/greener/Greener.js';
import { Plan } from '../features/plan/Plan.js';
import { Today } from '../features/today/Today.js';
import { Settings } from '../features/settings/Settings.js';
import { NotFound } from '../features/not-found/NotFound.js';

export function App() {
  return (
    <AppStateProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Landing />} />
          <Route path="/estimate" element={<Estimate />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Today />} />
            <Route path="plan" element={<Plan />} />
            <Route path="greener" element={<Greener />} />
            <Route path="ask" element={<AskRoute />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AppStateProvider>
  );
}

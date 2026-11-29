import { Outlet } from 'react-router-dom';
import { AppTabs } from './AppTabs.js';

/** Frame for every /app page: section tabs beside or below the page content. */
export function AppLayout() {
  return (
    <div className="app-layout">
      <AppTabs />
      <div className="app-content">
        <Outlet />
      </div>
    </div>
  );
}

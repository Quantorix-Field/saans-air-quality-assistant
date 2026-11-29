import { NavLink } from 'react-router-dom';
import type { MessageKey } from '../i18n/index.js';
import { useI18n } from '../i18n/index.js';

interface AppTab {
  to: string;
  labelKey: MessageKey;
}

/** The app sections in tab order. A section is added here when its page exists. */
export const APP_TABS: readonly AppTab[] = [
  { to: '/app', labelKey: 'nav.today' },
    { to: '/app/plan', labelKey: 'nav.plan' },
  { to: '/app/greener', labelKey: 'nav.greener' },
  { to: '/app/ask', labelKey: 'nav.ask' },
];

/** Bottom tab bar on phones, side rail on wide screens (see tabs.css). */
export function AppTabs() {
  const { t } = useI18n();
  return (
    <nav className="app-tabs" aria-label={t('nav.label')}>
      <ul>
        {APP_TABS.map((tab) => (
          <li key={tab.to}>
            <NavLink to={tab.to} end>
              {t(tab.labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

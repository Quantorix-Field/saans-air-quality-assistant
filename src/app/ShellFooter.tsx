import { Link } from 'react-router-dom';
import { PreferencesControls } from '../features/preferences/PreferencesControls.js';
import type { usePreferences } from '../features/preferences/usePreferences.js';
import { useI18n } from '../i18n/index.js';

interface ShellFooterProps {
  controls: ReturnType<typeof usePreferences>;
}

export function ShellFooter({ controls }: ShellFooterProps) {
  const { t } = useI18n();
  const { prefs, setTheme, setTextScale, toggleMotion, setLanguage } = controls;
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <PreferencesControls
          theme={prefs.theme}
          textScale={prefs.textScale}
          motionOff={prefs.motionOff}
          language={prefs.language}
          onTheme={setTheme}
          onTextScale={setTextScale}
          onToggleMotion={toggleMotion}
          onLanguage={setLanguage}
        />
        <div className="footer-legal">
          <p>
            {t('shell.attribution.before')}{' '}
            <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">
              Open-Meteo.com
            </a>{' '}
            {t('shell.attribution.after')}
          </p>
          <p>{t('shell.disclaimer')}</p>
          <p>
            <Link to="/estimate">{t('estimate.title')}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

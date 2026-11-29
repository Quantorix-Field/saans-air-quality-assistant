import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import type { Language } from '../../shared/domain/types.js';
import { usePreferences } from '../features/preferences/usePreferences.js';
import { I18nProvider, translate, useI18n } from '../i18n/index.js';
import type { MessageKey } from '../i18n/index.js';
import { ShellFooter } from './ShellFooter.js';

const TITLE_KEYS: Record<string, MessageKey> = {
  '/': 'shell.title.landing',
  '/app': 'shell.title.today',
  '/app/plan': 'shell.title.plan',
  '/estimate': 'shell.title.estimate',
  '/app/greener': 'shell.title.greener',
  '/app/ask': 'shell.title.ask',
  '/app/settings': 'shell.title.settings',
};

function titleKeyFor(pathname: string): MessageKey {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return TITLE_KEYS[path] ?? 'shell.title.notFound';
}

/** Keeps document.title in the active language. Runs on language or route change. */
function useDocumentTitle(language: Language, titleKey: MessageKey): void {
  useEffect(() => {
    document.title = translate(language, titleKey);
  }, [language, titleKey]);
}

/**
 * Announces a new page and moves focus to <main>, but only when the route changes.
 * It keeps the MessageKey, so a language switch alone never re-announces or moves focus.
 */
export function useRouteAnnouncement(
  pathname: string,
  titleKey: MessageKey,
  mainRef: RefObject<HTMLElement>,
): MessageKey | null {
  const lastPath = useRef(pathname);
  const [announced, setAnnounced] = useState<MessageKey | null>(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setAnnounced(titleKey);
    const id = setTimeout(() => {
      mainRef.current?.focus();
    }, 50);
    return () => clearTimeout(id);
  }, [pathname, titleKey, mainRef]);

  return announced;
}

function SkipLink() {
  const { t } = useI18n();
  return (
    <a href="#main" className="skip-link">
      {t('shell.skip')}
    </a>
  );
}

function ShellNav() {
  const { t } = useI18n();
  return (
    <nav className="site-nav" aria-label={t('shell.mainNav')}>
      <NavLink to="/" end>
        {t('shell.navHome')}
      </NavLink>
      <NavLink to="/app">{t('shell.navApp')}</NavLink>
      <NavLink to="/app/settings">{t('settings.nav')}</NavLink>
    </nav>
  );
}

function SiteHeader() {
  return (
    <header className="site-header" role="banner">
      <div className="container">
        <Link to="/" className="site-logo">
          Saans<span>.</span>
        </Link>
        <ShellNav />
      </div>
    </header>
  );
}

function ShellFrame({ controls }: { controls: ReturnType<typeof usePreferences> }) {
  const { pathname } = useLocation();
  const { t, language } = useI18n();
  const mainRef = useRef<HTMLElement>(null);
  const titleKey = titleKeyFor(pathname);

  useDocumentTitle(language, titleKey);
  const announced = useRouteAnnouncement(pathname, titleKey, mainRef);

  return (
    <>
      <SkipLink />
      <div id="route-announcer" aria-live="polite" aria-atomic="true">
        {announced ? t(announced) : ''}
      </div>
      <SiteHeader />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <ShellFooter controls={controls} />
    </>
  );
}

export function Shell() {
  const controls = usePreferences();
  return (
    <I18nProvider language={controls.prefs.language}>
      <ShellFrame controls={controls} />
    </I18nProvider>
  );
}

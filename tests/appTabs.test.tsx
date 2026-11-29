import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { APP_TABS, AppTabs } from '../src/app/AppTabs.js';
import { I18nProvider } from '../src/i18n/index.js';

function renderTabs(path: string, language: 'en' | 'hi' = 'en') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider language={language}>
        <AppTabs />
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('AppTabs', () => {
  it('is a labelled navigation with one link per tab', () => {
    renderTabs('/app');
    const nav = screen.getByRole('navigation', { name: 'App sections' });
    expect(within(nav).getAllByRole('link')).toHaveLength(APP_TABS.length);
    expect(screen.getByRole('link', { name: 'Today' }).getAttribute('href')).toBe('/app');
    expect(screen.getByRole('link', { name: 'Plan' }).getAttribute('href')).toBe('/app/plan');
  });

  it('marks Today as current on /app and nothing else', () => {
    renderTabs('/app');
    expect(screen.getByRole('link', { name: 'Today' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Plan' }).getAttribute('aria-current')).toBeNull();
  });

  it('marks Plan as current on /app/plan and not Today', () => {
    renderTabs('/app/plan');
    expect(screen.getByRole('link', { name: 'Plan' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Today' }).getAttribute('aria-current')).toBeNull();
  });

  it('marks no tab on a page that is not a tab', () => {
    renderTabs('/app/settings');
    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('aria-current')).toBeNull();
    }
  });

  it('shows Hindi labels', () => {
    renderTabs('/app', 'hi');
    expect(screen.getByRole('navigation', { name: 'ऐप के अनुभाग' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'आज' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'योजना' })).toBeDefined();
  });
});

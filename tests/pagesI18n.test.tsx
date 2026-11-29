import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/app/App.js';
import { Landing } from '../src/features/landing/Landing.js';
import { NotFound } from '../src/features/not-found/NotFound.js';
import { PreferencesControls } from '../src/features/preferences/PreferencesControls.js';
import { I18nProvider } from '../src/i18n/index.js';
import { en } from '../src/i18n/en.js';
import { hi } from '../src/i18n/hi.js';
import type { Language } from '../shared/domain/types.js';

function renderPage(language: Language, page: ReactNode) {
  return render(
    <MemoryRouter>
      <I18nProvider language={language}>{page}</I18nProvider>
    </MemoryRouter>,
  );
}

function renderControls(language: Language, motionOff = false) {
  const handlers = {
    onTheme: vi.fn(),
    onTextScale: vi.fn(),
    onToggleMotion: vi.fn(),
    onLanguage: vi.fn(),
  };
  renderPage(
    language,
    <PreferencesControls
      theme="system"
      textScale={1}
      motionOff={motionOff}
      language={language}
      {...handlers}
    />,
  );
  return handlers;
}

function renderApp(path: string, language: Language) {
  localStorage.setItem(
    'saans:prefs',
    JSON.stringify({ theme: 'system', textScale: 1, motionOff: false, language }),
  );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  document.title = '';
  document.documentElement.lang = '';
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Landing', () => {
  function heroSection(): HTMLElement {
    const hero = document.getElementById('hero-heading')?.closest('section');
    if (!hero) throw new Error('hero section not found');
    return hero;
  }

  it('keeps the English copy', () => {
    renderPage('en', <Landing />);
    expect(screen.getByRole('heading', { level: 1, name: /Know your air/ })).toBeDefined();
    expect(
      within(heroSection()).getByRole('link', { name: 'Check air quality now' }),
    ).toBeDefined();
    expect(screen.getAllByRole('link', { name: 'Check air quality now' })).toHaveLength(2);
  });

  it('shows Hindi copy', () => {
    renderPage('hi', <Landing />);
    expect(screen.getByRole('heading', { level: 1, name: /अपनी हवा को जानिए/ })).toBeDefined();
    expect(
      within(heroSection()).getByRole('link', { name: 'अभी वायु गुणवत्ता देखें' }),
    ).toBeDefined();
    expect(screen.queryByText(en['landing.faq.heading'])).toBeNull();
    expect(screen.getByText(hi['landing.faq.heading'])).toBeDefined();
  });
});

describe('NotFound', () => {
  it('keeps the English copy', () => {
    renderPage('en', <NotFound />);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Go home' }).getAttribute('href')).toBe('/');
  });

  it('shows Hindi copy', () => {
    renderPage('hi', <NotFound />);
    expect(screen.getByRole('heading', { name: 'पृष्ठ नहीं मिला' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'होम पर जाएँ' }).getAttribute('href')).toBe('/');
  });
});

describe('PreferencesControls', () => {
  it('keeps the English labels byte-identical', () => {
    renderControls('en');
    expect(screen.getByLabelText('Language / भाषा').tagName).toBe('SELECT');
    expect(screen.getByRole('button', { name: 'Pause animations' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Larger text' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Smaller text' })).toBeDefined();
    expect(screen.getByLabelText('Dark')).toBeDefined();
    expect(screen.getByText('Text size 100%')).toBeDefined();
  });

  it('shows Hindi labels', () => {
    renderControls('hi');
    expect(screen.getByLabelText('भाषा / Language').tagName).toBe('SELECT');
    expect(screen.getByRole('button', { name: 'एनिमेशन रोकें' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'बड़ा टेक्स्ट' })).toBeDefined();
    expect(screen.getByLabelText('गहरा')).toBeDefined();
    expect(screen.getByText('टेक्स्ट आकार 100%')).toBeDefined();
  });

  it('shows the resume label when motion is off', () => {
    renderControls('hi', true);
    const btn = screen.getByRole('button', { name: 'एनिमेशन फिर शुरू करें' });
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.className).toContain('btn-compact');
    expect(btn.hasAttribute('style')).toBe(false);
  });

  it('reports changes through the callbacks', () => {
    const handlers = renderControls('en');
    fireEvent.click(screen.getByRole('button', { name: 'Larger text' }));
    expect(handlers.onTextScale).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByLabelText('Light'));
    expect(handlers.onTheme).toHaveBeenCalledWith('light');
    fireEvent.change(screen.getByLabelText('Language / भाषा'), { target: { value: 'hi' } });
    expect(handlers.onLanguage).toHaveBeenCalledWith('hi');
    fireEvent.click(screen.getByRole('button', { name: 'Pause animations' }));
    expect(handlers.onToggleMotion).toHaveBeenCalledTimes(1);
  });

  it('disables the text size buttons at the limits', () => {
    renderControls('en');
    const smaller = screen.getByRole('button', { name: 'Smaller text' }) as HTMLButtonElement;
    expect(smaller.disabled).toBe(true);
    const larger = screen.getByRole('button', { name: 'Larger text' }) as HTMLButtonElement;
    expect(larger.disabled).toBe(false);
  });
});

describe('Shell', () => {
  it('renders English chrome and title', () => {
    renderApp('/', 'en');
    expect(document.title).toBe('Landing – Saans');
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toBeDefined();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeDefined();
    expect(screen.getByText('Saans gives general guidance, not medical advice.')).toBeDefined();
  });

  it('renders Hindi chrome and title', () => {
    renderApp('/', 'hi');
    expect(document.title).toBe('मुखपृष्ठ – साँस');
    expect(screen.getByRole('link', { name: 'मुख्य सामग्री पर जाएँ' })).toBeDefined();
    const nav = screen.getByRole('navigation', { name: 'मुख्य नेविगेशन' });
    expect(nav.textContent).toContain('होम');
    expect(screen.getByText(hi['shell.disclaimer'])).toBeDefined();
  });

  it('keeps the data attribution link safe in both languages', () => {
    renderApp('/', 'hi');
    const link = screen.getByRole('link', { name: 'Open-Meteo.com' });
    expect(link.getAttribute('href')).toBe('https://open-meteo.com');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('uses the not-found title for unknown paths', () => {
    renderApp('/nowhere', 'en');
    expect(document.title).toBe('Page not found – Saans');
  });

  it('ignores a trailing slash when choosing the title', () => {
    renderApp('/app/settings/', 'en');
    expect(document.title).toBe('Settings – Saans');
  });

  it('translates the title on a language switch without announcing or moving focus', () => {
    vi.useFakeTimers();
    renderApp('/', 'en');
    const live = document.getElementById('route-announcer');
    fireEvent.change(screen.getByLabelText('Language / भाषा'), { target: { value: 'hi' } });
    expect(document.title).toBe('मुखपृष्ठ – साँस');
    expect(document.documentElement.lang).toBe('hi');
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(live?.textContent).toBe('');
    expect(document.activeElement).not.toBe(document.getElementById('main'));
  });

  it('after navigation a language switch does not move focus again', () => {
    vi.useFakeTimers();
    renderApp('/', 'en');
    act(() => {
      fireEvent.click(screen.getByRole('link', { name: 'App' }));
    });
    expect(document.getElementById('route-announcer')?.textContent).toBe('Today – Saans');
    act(() => {
      vi.advanceTimersByTime(50);
    });
    const main = document.getElementById('main');
    expect(document.activeElement).toBe(main);

    main?.blur();
    fireEvent.change(screen.getByLabelText('Language / भाषा'), { target: { value: 'hi' } });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(document.title).toBe('आज – साँस');
    expect(document.activeElement).not.toBe(main);
  });
});

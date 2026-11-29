import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ASSUMPTION_LIST } from '../shared/domain/assumptions.js';
import type { AssumptionEntry } from '../shared/domain/assumptions.js';
import type { Language } from '../shared/domain/types.js';
import { App } from '../src/app/App.js';
import { ESTIMATE_IDS, Estimate } from '../src/features/estimate/Estimate.js';
import { I18nProvider, translate } from '../src/i18n/index.js';
import type { MessageKey } from '../src/i18n/index.js';

type Part = 'label' | 'value' | 'note';
const PARTS: readonly Part[] = ['label', 'value', 'note'];

function keyFor(id: (typeof ESTIMATE_IDS)[number], part: Part): MessageKey {
  return `estimate.${id}.${part}`;
}

function entryFor(id: string): AssumptionEntry {
  const entry = ASSUMPTION_LIST.find((e) => e.id === id);
  if (!entry) throw new Error(`no assumption ${id}`);
  return entry;
}

/** Numbers in a text, ignoring words and units written in Latin letters (PM2.5, CO2, km/L). */
function numbersIn(text: string): string[] {
  return (text.replace(/[A-Za-z][A-Za-z0-9./]*/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []).sort();
}

function renderEstimate(language: Language) {
  return render(
    <I18nProvider language={language}>
      <Estimate />
    </I18nProvider>,
  );
}

function renderRoute(language: Language) {
  localStorage.clear();
  localStorage.setItem(
    'saans:prefs',
    JSON.stringify({ theme: 'system', textScale: 1, motionOff: false, language }),
  );
  return render(
    <MemoryRouter initialEntries={['/estimate']}>
      <App />
    </MemoryRouter>,
  );
}

describe('How we estimate: content matches the shared assumptions', () => {
  it('lists the same ids as ASSUMPTION_LIST', () => {
    expect([...ESTIMATE_IDS]).toEqual(ASSUMPTION_LIST.map((e) => e.id));
  });

  it('keeps the English text word for word equal to ASSUMPTION_LIST', () => {
    for (const id of ESTIMATE_IDS) {
      const entry = entryFor(id);
      for (const part of PARTS) {
        expect(translate('en', keyFor(id, part))).toBe(entry[part]);
      }
    }
  });

  it('keeps every number in the Hindi value and note', () => {
    for (const id of ESTIMATE_IDS) {
      const entry = entryFor(id);
      for (const part of ['value', 'note'] as const) {
        expect(numbersIn(translate('hi', keyFor(id, part)))).toEqual(numbersIn(entry[part]));
      }
    }
  });
});

describe('How we estimate page', () => {
  it('shows every assumption in English', () => {
    renderEstimate('en');
    expect(screen.getByRole('heading', { level: 1, name: 'How we estimate' })).toBeDefined();
    const list = screen.getByRole('region', { name: 'Assumptions behind the numbers' });
    const headings = within(list).getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual(ASSUMPTION_LIST.map((e) => e.label));
    for (const entry of ASSUMPTION_LIST) {
      expect(within(list).getByText(entry.value)).toBeDefined();
      expect(within(list).getByText(entry.note)).toBeDefined();
    }
  });

  it('explains where the AI fits and what the numbers are not', () => {
    renderEstimate('en');
    expect(screen.getByRole('region', { name: 'Where the AI fits' })).toBeDefined();
    const limits = screen.getByRole('region', { name: 'What these numbers are not' });
    expect(within(limits).getByText(/seek medical care/)).toBeDefined();
  });

  it('shows the page in Hindi without broken text', () => {
    const { container } = renderEstimate('hi');
    expect(screen.getByRole('heading', { level: 1, name: 'हम अनुमान कैसे लगाते हैं' })).toBeDefined();
    expect(screen.getByRole('heading', { level: 3, name: 'यात्रा की गति' })).toBeDefined();
    const text = container.textContent ?? '';
    expect(text).not.toContain('{');
    expect(text).not.toContain('undefined');
    expect(text).not.toContain('NaN');
  });
});

describe('How we estimate route', () => {
  it('opens at /estimate with its title and a footer link', () => {
    renderRoute('en');
    expect(screen.getByRole('heading', { level: 1, name: 'How we estimate' })).toBeDefined();
    expect(document.title).toBe('How we estimate – Saans');
    const footer = screen.getByRole('contentinfo');
    const link = within(footer).getByRole('link', { name: 'How we estimate' });
    expect(link.getAttribute('href')).toBe('/estimate');
  });

  it('uses the Hindi title and footer link', () => {
    renderRoute('hi');
    expect(document.title).toBe('हम अनुमान कैसे लगाते हैं – साँस');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'हम अनुमान कैसे लगाते हैं' })).toBeDefined();
  });
});

import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { DoseComparison } from '../shared/domain/dose.js';
import { I18nProvider } from '../src/i18n/index.js';
import { DoseCard } from '../src/features/today/DoseCard.js';

const SAVING: DoseComparison = { nowUg: 36, bestUg: 6.5, savedUg: 29.5, savedPercent: 82 };
const NO_SAVING: DoseComparison = { nowUg: 14.4, bestUg: 14.4, savedUg: 0, savedPercent: 0 };

function renderCard(
  dose: DoseComparison,
  props: { hasN95?: boolean; heading?: string; note?: string } = {},
  language: 'en' | 'hi' = 'en',
) {
  return render(
    <I18nProvider language={language}>
      <DoseCard dose={dose} hasN95={props.hasN95 ?? false} heading={props.heading} note={props.note} />
    </I18nProvider>,
  );
}

describe('DoseCard', () => {
  it('uses the Today heading and the 60 minute walk note by default', () => {
    renderCard(SAVING);
    expect(screen.getByRole('heading', { level: 2, name: 'Going out now vs in your best window' })).toBeDefined();
    expect(screen.getByText('Estimate for a 60 min walk')).toBeDefined();
  });

  it('mentions the N95 in the default note when the person has one', () => {
    renderCard(SAVING, { hasN95: true });
    expect(screen.getByText('Estimate for a 60 min walk with N95 mask')).toBeDefined();
  });

  it('shows both doses and what is saved', () => {
    renderCard(SAVING);
    expect(screen.getByText('36 µg')).toBeDefined();
    expect(screen.getByText('6.5 µg')).toBeDefined();
    expect(screen.getByText('29.5 µg less (82% lower)')).toBeDefined();
  });

  it('replaces the heading and the note when a page passes its own', () => {
    renderCard(SAVING, { hasN95: true, heading: 'Dose for this outing', note: 'Estimate: Run, 30 minutes' });
    expect(screen.getByRole('heading', { level: 2, name: 'Dose for this outing' })).toBeDefined();
    expect(screen.getByText('Estimate: Run, 30 minutes')).toBeDefined();
    expect(screen.queryByText('Going out now vs in your best window')).toBeNull();
    expect(screen.queryByText(/60 min walk/)).toBeNull();
  });

  it('names its region after the heading it shows', () => {
    renderCard(SAVING, { heading: 'Dose for this outing' });
    expect(screen.getByRole('region', { name: 'Dose for this outing' })).toBeDefined();
  });

  it('says nothing about savings when there are none', () => {
    renderCard(NO_SAVING);
    expect(screen.getAllByText('14.4 µg')).toHaveLength(2);
    expect(screen.queryByText(/less/)).toBeNull();
  });

  it('shows the Hindi defaults and Hindi overrides', () => {
    const { unmount } = renderCard(SAVING, {}, 'hi');
    expect(screen.getByRole('heading', { level: 2, name: 'अभी बाहर जाना बनाम सर्वोत्तम समय में' })).toBeDefined();
    expect(screen.getByText('60 मिनट पैदल चलने का अनुमान')).toBeDefined();
    expect(screen.getByText('29.5 µg कम (82% कम)')).toBeDefined();
    unmount();
    renderCard(SAVING, { heading: 'यह बाहर जाना', note: 'अनुमान: दौड़ना' }, 'hi');
    expect(screen.getByRole('heading', { level: 2, name: 'यह बाहर जाना' })).toBeDefined();
    expect(screen.getByText('अनुमान: दौड़ना')).toBeDefined();
  });
});

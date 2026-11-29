import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { AirResponse } from '../shared/schemas.js';
import { AppStateProvider } from '../src/app/AppState.js';
import * as useAirModule from '../src/data/useAir.js';
import { Plan } from '../src/features/plan/Plan.js';
import { I18nProvider } from '../src/i18n/index.js';
import { cleanupTodayEnv, DELHI, makeAir, makeHours, makeUseAirState, PROFILE, resetTodayEnv } from './todayFixtures.js';

type PartialAir = Partial<useAirModule.UseAirResult>;

function mockAir(partial: PartialAir): void {
  vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState(partial));
}

function renderPlan(language: 'en' | 'hi' = 'en', profile: object | null = PROFILE) {
  if (profile) {
    localStorage.setItem('saans:place', JSON.stringify(DELHI));
    localStorage.setItem('saans:profile', JSON.stringify(profile));
  }
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <I18nProvider language={language}>
          <Plan />
        </I18nProvider>
      </AppStateProvider>
    </MemoryRouter>,
  );
}

function windowsRegion() {
  return screen.getByRole('region', { name: 'Cleanest times to go out' });
}

function doseRegion() {
  return screen.getByRole('region', { name: 'Estimated dose for this outing' });
}

function choose(name: string): void {
  fireEvent.click(screen.getByRole('radio', { name }));
}

describe('Plan page', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('shows onboarding until a place and a profile are saved', () => {
    mockAir({ status: 'idle', data: undefined });
    renderPlan('en', null);
    expect(screen.getByRole('heading', { level: 1, name: /Choose your city/i })).toBeDefined();
    expect(screen.queryByRole('group', { name: 'What will you do?' })).toBeNull();
  });

  it('shows the choices and announces loading while there is no data yet', () => {
    mockAir({ status: 'loading', data: undefined });
    renderPlan();
    expect(screen.getByRole('heading', { level: 1, name: 'Plan your outing in Delhi' })).toBeDefined();
    expect(screen.getByRole('group', { name: 'How long will you be out?' })).toBeDefined();
    expect(screen.getByRole('status').textContent).toBe('Loading air quality data for Delhi…');
    expect(screen.queryByRole('region', { name: 'Cleanest times to go out' })).toBeNull();
  });

  it('shows an alert with Retry when the air cannot be loaded and nothing is cached', () => {
    const refresh = vi.fn();
    mockAir({ status: 'error', data: undefined, error: 'server', refresh });
    renderPlan();
    expect(screen.getByRole('alert').textContent).toMatch(/Server error/);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('keeps showing results while a refresh is loading', () => {
    mockAir({ status: 'loading' });
    renderPlan();
    expect(screen.queryByText(/Loading air quality data/)).toBeNull();
    expect(windowsRegion()).toBeDefined();
  });

  it('starts with a one hour walk and explains the air right now', () => {
    mockAir({});
    renderPlan();
    expect((screen.getByRole('radio', { name: '1 hour' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'Walk' }) as HTMLInputElement).checked).toBe(true);
    const now = screen.getByRole('region', { name: 'The air right now' });
    expect(within(now).getByText('PM2.5 is 100 µg/m³')).toBeDefined();
    expect(within(now).getByText('6.7 times the WHO 24-hour guideline of 15 µg/m³')).toBeDefined();
  });

  it('lists the cleanest window first, the worst hour, and the whole-hour note', () => {
    mockAir({});
    renderPlan();
    const region = windowsRegion();
    const items = within(region).getAllByRole('listitem').map((item) => item.textContent);
    expect(items[0]).toBe('today 06:00 to 07:00, PM2.5 18');
    expect(items).toContain('today 16:00, PM2.5 250');
    expect(within(region).getByText('Windows are whole hours. A 60-minute outing fits in a window of 1 h.')).toBeDefined();
    expect(within(region).getByRole('heading', { level: 3, name: 'Worst hours' })).toBeDefined();
  });

  it('compares the dose now with the best window, with the N95 noted', () => {
    mockAir({});
    renderPlan();
    const dose = doseRegion();
    expect(within(dose).getByText('Estimate: Walk, 60 minutes, wearing your N95')).toBeDefined();
    expect(within(dose).getByText('36 µg')).toBeDefined();
    expect(within(dose).getByText('6.5 µg')).toBeDefined();
    expect(within(dose).getByText('29.5 µg less (82% lower)')).toBeDefined();
  });

  it('recalculates the windows and the dose when the length changes', () => {
    mockAir({});
    renderPlan();
    choose('1 hour 30 minutes');
    const items = within(windowsRegion()).getAllByRole('listitem').map((item) => item.textContent);
    expect(items[0]).toBe('today 05:00 to 07:00, PM2.5 59');
    expect(screen.getByText('Windows are whole hours. A 90-minute outing fits in a window of 2 h.')).toBeDefined();
    const dose = doseRegion();
    expect(within(dose).getByText('Estimate: Walk, 90 minutes, wearing your N95')).toBeDefined();
    expect(within(dose).getByText('54 µg')).toBeDefined();
    expect(within(dose).getByText('31.9 µg')).toBeDefined();
    expect(within(dose).getByText('22.1 µg less (41% lower)')).toBeDefined();
  });

  it('raises the dose and explains why when the activity is running', () => {
    mockAir({});
    renderPlan();
    expect(screen.queryByText(/Cycling and running make you breathe/)).toBeNull();
    choose('Run');
    const dose = doseRegion();
    expect(within(dose).getByText('90 µg')).toBeDefined();
    expect(within(dose).getByText('16.2 µg')).toBeDefined();
    expect(screen.getByText(/Cycling and running make you breathe in noticeably more air/)).toBeDefined();
    choose('Walk');
    expect(screen.queryByText(/Cycling and running make you breathe/)).toBeNull();
  });

  it('leaves the N95 out of the note and the dose when the person has none', () => {
    mockAir({});
    renderPlan('en', { ...PROFILE, hasN95: false });
    const dose = doseRegion();
    expect(within(dose).getByText('Estimate: Walk, 60 minutes')).toBeDefined();
    expect(within(dose).getByText('120 µg')).toBeDefined();
    expect(within(dose).getByText('21.6 µg')).toBeDefined();
    expect(within(dose).getByText('98.4 µg less (82% lower)')).toBeDefined();
  });

  it('says going out now is as clean as the best window when nothing would be saved', () => {
    const flat: AirResponse = { ...makeAir(), hours: makeHours(40) };
    mockAir({ data: flat });
    renderPlan();
    expect(screen.getByText('Going out now is about as clean as your best window.')).toBeDefined();
    expect(within(doseRegion()).queryByText(/less/)).toBeNull();
  });

  it('explains what is missing when there is no current PM2.5 reading', () => {
    const air = makeAir();
    const hours = air.hours.map((hour, index) => (index === air.nowIndex ? { ...hour, pm25: null } : hour));
    mockAir({ data: { ...air, hours } });
    renderPlan();
    expect(screen.getByText('No current PM2.5 reading is available.')).toBeDefined();
    expect(screen.getByText(/A current PM2.5 reading and a clean window are needed/)).toBeDefined();
    expect(within(doseRegion()).queryByText(/µg/)).toBeNull();
  });

  it('shows the stale banner with Retry above the results', () => {
    const refresh = vi.fn();
    mockAir({ isStale: true, ageHours: 5, refresh });
    renderPlan();
    expect(screen.getByRole('status').textContent).toMatch(/5/);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('always carries the medical note', () => {
    mockAir({});
    renderPlan();
    expect(screen.getByText(/Not medical advice/)).toBeDefined();
  });
});

describe('Plan page in Hindi', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('shows Hindi headings, labels, windows and dose', () => {
    mockAir({});
    renderPlan('hi');
    expect(screen.getByRole('heading', { level: 1, name: 'Delhi में अपनी बाहर जाने की योजना बनाएं' })).toBeDefined();
    expect((screen.getByRole('radio', { name: 'पैदल चलना' }) as HTMLInputElement).checked).toBe(true);
    const windows = screen.getByRole('region', { name: 'बाहर जाने के सबसे साफ़ समय' });
    expect(within(windows).getAllByRole('listitem')[0]?.textContent).toBe('आज 06:00 से 07:00, PM2.5 18');
    const dose = screen.getByRole('region', { name: 'इस बार बाहर जाने का अनुमानित डोज़' });
    expect(within(dose).getByText('अनुमान: पैदल चलना, 60 मिनट, आपके N95 मास्क के साथ')).toBeDefined();
  });

  it('recalculates in Hindi too', () => {
    mockAir({});
    renderPlan('hi');
    fireEvent.click(screen.getByRole('radio', { name: 'दौड़ना' }));
    const dose = screen.getByRole('region', { name: 'इस बार बाहर जाने का अनुमानित डोज़' });
    expect(within(dose).getByText('90 µg')).toBeDefined();
    expect(screen.getByText(/साइकिल चलाने और दौड़ने में/)).toBeDefined();
  });
});

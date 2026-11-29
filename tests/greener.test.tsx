import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppStateProvider } from '../src/app/AppState.js';
import * as useAirModule from '../src/data/useAir.js';
import { Greener } from '../src/features/greener/Greener.js';
import { I18nProvider } from '../src/i18n/index.js';
import { cleanupTodayEnv, DELHI, makeAir, makeUseAirState, PROFILE, resetTodayEnv } from './todayFixtures.js';

function mockAir(partial: Partial<useAirModule.UseAirResult>): void {
  vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState(partial));
}

function renderGreener(language: 'en' | 'hi' = 'en', profile: object | null = PROFILE) {
  if (profile) {
    localStorage.setItem('saans:place', JSON.stringify(DELHI));
    localStorage.setItem('saans:profile', JSON.stringify(profile));
  }
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <I18nProvider language={language}>
          <Greener />
        </I18nProvider>
      </AppStateProvider>
    </MemoryRouter>,
  );
}

const impactRegion = () => screen.getByRole('region', { name: 'Your monthly climate impact' });
const doseRegion = () => screen.getByRole('region', { name: 'What it does to the air you breathe' });

function choose(label: string, value: string): void {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('Greener page', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('shows onboarding until a place and a profile are saved', () => {
    mockAir({ status: 'idle', data: undefined });
    renderGreener('en', null);
    expect(screen.getByRole('heading', { level: 1, name: /Choose your city/i })).toBeDefined();
    expect(screen.queryByLabelText('How you travel now')).toBeNull();
  });

  it('starts from the metro commute and warns that cycling raises the dose', () => {
    mockAir({});
    renderGreener();
    expect(screen.getByRole('heading', { level: 1, name: 'Greener commute in Delhi' })).toBeDefined();
    expect((screen.getByLabelText('How you travel now') as HTMLSelectElement).value).toBe('metro');
    expect((screen.getByLabelText('Cleaner alternative') as HTMLSelectElement).value).toBe('cycle');
    expect(within(impactRegion()).getByText('Switching saves about 13 kg CO2e a month.')).toBeDefined();
    expect(within(impactRegion()).queryByText(/litres of fuel/)).toBeNull();
    const dose = doseRegion();
    expect(within(dose).getByText(/about 248 µg more PM2.5 a day/)).toBeDefined();
    expect(within(dose).getByText(/today 06:00 to 07:00, PM2.5 18\) the same trip would be about 50.4 µg/)).toBeDefined();
  });

  it('updates the figures when the person switches from a petrol car to the metro', () => {
    mockAir({});
    renderGreener();
    choose('How you travel now', 'carPetrol');
    choose('Cleaner alternative', 'metro');
    expect(within(impactRegion()).getByText('Switching saves about 53.7 kg CO2e a month.')).toBeDefined();
    expect(within(impactRegion()).getByText('That is about 28.9 litres of fuel a month.')).toBeDefined();
    expect(within(doseRegion()).getByText(/lowers your daily PM2.5 dose by about 16 µg/)).toBeDefined();
    expect(within(doseRegion()).queryByText(/cleanest window/)).toBeNull();
  });

  it('says so when the new choice emits more than the old one', () => {
    mockAir({});
    renderGreener();
    choose('How you travel now', 'metro');
    choose('Cleaner alternative', 'bus');
    expect(within(impactRegion()).getByText('This choice emits about 8.7 kg CO2e more a month.')).toBeDefined();
  });

  it('says nothing changes when both choices are the same', () => {
    mockAir({});
    renderGreener();
    choose('Cleaner alternative', 'metro');
    expect(within(impactRegion()).getByText('This switch does not change your emissions.')).toBeDefined();
  });

  it('changes the distance and the days per week', () => {
    mockAir({});
    renderGreener();
    choose('One-way distance', '20');
    choose('Days per week', '3');
    expect(within(impactRegion()).getByText('About 520 km a month on this commute.')).toBeDefined();
  });

  it('shows the climate figures and a status while the air is loading', () => {
    mockAir({ status: 'loading', data: undefined });
    renderGreener();
    expect(screen.getByRole('status').textContent).toBe('Loading air quality data for Delhi…');
    expect(impactRegion()).toBeDefined();
    expect(screen.queryByRole('region', { name: 'What it does to the air you breathe' })).toBeNull();
  });

  it('shows an alert with Retry when the air cannot be loaded, and keeps the climate figures', () => {
    const refresh = vi.fn();
    mockAir({ status: 'error', data: undefined, error: 'server', refresh });
    renderGreener();
    expect(screen.getByRole('alert').textContent).toMatch(/Server error/);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(impactRegion()).toBeDefined();
  });

  it('asks for a current reading when PM2.5 is missing now', () => {
    const air = makeAir();
    mockAir({ data: { ...air, hours: air.hours.map((h, i) => (i === air.nowIndex ? { ...h, pm25: null } : h)) } });
    renderGreener();
    expect(within(doseRegion()).getByText(/current PM2.5 reading is needed/)).toBeDefined();
  });

  it('renders in Hindi without leftover placeholders', () => {
    mockAir({});
    renderGreener('hi');
    expect(screen.getByRole('heading', { level: 1, name: 'Delhi में हरित आवागमन' })).toBeDefined();
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/[{}]|undefined|NaN/);
    expect(text).toContain('किग्रा CO2e');
  });
});

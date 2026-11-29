import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import type { BandKey } from '../shared/domain/bands.js';
import type { AirResponse } from '../shared/schemas.js';
import * as api from '../src/data/api.js';
import * as useAirModule from '../src/data/useAir.js';
import type { UseAirResult } from '../src/data/useAir.js';
import {
  ADVICE_AI,
  cleanupTodayEnv,
  makeHours,
  makeUseAirState,
  renderToday,
  resetTodayEnv,
} from './todayFixtures.js';

describe('Today dashboard', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('renders onboarding when place or profile is missing', () => {
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ status: 'idle', data: undefined }));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);
    renderToday('en', false);
    expect(screen.getByRole('heading', { level: 1, name: /Choose your city/i })).toBeDefined();
    expect(document.documentElement.getAttribute('data-band')).toBeNull();
  });

  it('shows skeleton while loading without blocking and announces via aria-live', () => {
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ status: 'loading', data: undefined }));
    vi.spyOn(api, 'getAdvice').mockReturnValue(new Promise(() => {}));
    const { container } = renderToday();
    expect(screen.getByRole('heading', { level: 1, name: 'Today in Delhi' })).toBeDefined();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByText(/Loading air quality data for Delhi/i)).toBeDefined();
    expect(screen.getByText(/Modelled estimate \(CAMS\), not a ground sensor/i)).toBeDefined();
  });

  it('shows full-page alert error with Retry when air fails with no data', () => {
    const refresh = vi.fn();
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(
      makeUseAirState({ status: 'error', data: undefined, error: 'server', refresh }),
    );
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);
    renderToday();
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/Server error/i);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(document.documentElement.getAttribute('data-band')).toBeNull();
  });

  it('shows not-enough-data state when naqi is null', () => {
    const singlePoint: AirResponse = {
      hours: [{ time: '2026-11-21T00:00', pm25: 45, pm10: 60, no2: 20, so2: 10, o3: 30, co: 400 }],
      nowIndex: 0,
      usAqi: 75,
      observedAt: '2026-11-21T00:00',
      dataAgeHours: 0.1,
    };
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ data: singlePoint }));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);
    renderToday();
    expect(screen.getByRole('heading', { level: 2, name: /Not enough data yet/i })).toBeDefined();
    expect(screen.getByText('Updated 00:00')).toBeDefined();
    expect(document.documentElement.getAttribute('data-band')).toBeNull();
  });

  it.each<{ band: BandKey; pm25: number; label: string }>([
    { band: 'good', pm25: 15, label: 'Good' },
    { band: 'satisfactory', pm25: 45, label: 'Satisfactory' },
    { band: 'moderate', pm25: 75, label: 'Moderate' },
    { band: 'poor', pm25: 100, label: 'Poor' },
    { band: 'veryPoor', pm25: 180, label: 'Very Poor' },
    { band: 'severe', pm25: 320, label: 'Severe' },
  ])('renders ring content and sets data-band for band $band', async ({ band, pm25, label }) => {
    const hours = makeHours(pm25);
    const air: AirResponse = { hours, nowIndex: 24, usAqi: 120, observedAt: '2026-11-21T00:00', dataAgeHours: 0.2 };
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ data: air }));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);

    const { unmount } = renderToday();
    expect(screen.getByText(label)).toBeDefined();
    expect(screen.getByText(/Your caution level/i)).toBeDefined();
    expect(screen.getByText(/US AQI: 120/i)).toBeDefined();
    expect(document.documentElement.getAttribute('data-band')).toBe(band);

    await waitFor(() => {
      expect(screen.getByText(ADVICE_AI.summary)).toBeDefined();
    });

    unmount();
    expect(document.documentElement.getAttribute('data-band')).toBeNull();
  });

  it.each<{
    name: string;
    airPatch: Partial<UseAirResult>;
    expected: RegExp;
  }>([
    {
      name: 'offline banner',
      airPatch: { isOffline: true, ageHours: 2, isStale: true },
      expected: /You are offline, showing data from 2 hours ago/i,
    },
    {
      name: 'stale banner (> 3h)',
      airPatch: { isStale: true, ageHours: 5 },
      expected: /Data is 5 hours old/i,
    },
    {
      name: 'refresh failed with cached data',
      airPatch: { status: 'error', error: 'network' },
      expected: /Could not refresh air data/i,
    },
    {
      name: 'rate limited with cached data',
      airPatch: { status: 'error', error: 'rate_limited' },
      expected: /Too many requests/i,
    },
  ])('renders $name', async ({ airPatch, expected }) => {
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState(airPatch));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);
    renderToday();
    const banner = screen.getByRole('status');
    expect(banner.textContent).toMatch(expected);
    await waitFor(() => {
      expect(screen.getByText(ADVICE_AI.summary)).toBeDefined();
    });
  });
});

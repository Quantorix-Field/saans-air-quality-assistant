import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { BandKey } from '../shared/domain/bands.js';
import type { HourlyPoint } from '../shared/domain/types.js';
import type { AdviceResponse, AirResponse, Place } from '../shared/schemas.js';
import { AppStateProvider } from '../src/app/AppState.js';
import * as api from '../src/data/api.js';
import { clearAdviceCache, buildAdviceKey } from '../src/data/useAdvice.js';
import * as useAirModule from '../src/data/useAir.js';
import type { UseAirResult } from '../src/data/useAir.js';
import { Today } from '../src/features/today/Today.js';
import { I18nProvider } from '../src/i18n/index.js';

const DELHI: Place = {
  name: 'Delhi',
  region: 'Delhi',
  country: 'India',
  lat: 28.61,
  lon: 77.21,
};

const PROFILE = {
  ageGroup: 'adult' as const,
  conditions: [] as ('asthmaCopd' | 'heart' | 'pregnancy')[],
  commuteMode: 'metro' as const,
  hasPurifier: false,
  hasN95: true,
  outdoorHours: { start: 5, end: 21 },
};

function makeHours(pm25: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint[] {
  const start = Date.UTC(2026, 10, 20, 0, 0);
  return Array.from({ length: 72 }, (_, i) => {
    const d = new Date(start + i * 3_600_000);
    return {
      time: d.toISOString().slice(0, 16),
      pm25,
      pm10: pm25 + 15,
      no2: 30,
      so2: 12,
      o3: 35,
      co: 400,
      ...overrides,
    };
  });
}

function makeAir(pm25 = 100, overrides: Partial<HourlyPoint> = {}): AirResponse {
  const hours = makeHours(pm25, overrides);
  // 2026-11-21T00:00 is index 24. Put clean window at 06:00 (idx 30) and dirty hour at 16:00 (idx 40), plus null gap at idx 26.
  hours[26] = { ...hours[26]!, pm25: null, pm10: null };
  hours[30] = { ...hours[30]!, pm25: 18, pm10: 30 };
  hours[40] = { ...hours[40]!, pm25: 250, pm10: 300 };
  return {
    hours,
    nowIndex: 24,
    usAqi: 180,
    observedAt: '2026-11-21T00:00',
    dataAgeHours: 0.2,
  };
}

function makeUseAirState(partial: Partial<UseAirResult>): UseAirResult {
  return {
    status: 'success',
    data: makeAir(),
    error: undefined,
    ageHours: 0.2,
    isStale: false,
    isOffline: false,
    refresh: vi.fn(),
    ...partial,
  };
}

const ADVICE_AI: AdviceResponse = {
  source: 'ai',
  language: 'en',
  summary: 'Air quality is poor in Delhi today.',
  tips: ['Take your morning walk between 06:00 and 07:00.'],
  actions: [
    {
      id: 'n95-wear',
      category: 'health',
      title: 'Wear your N95 when you go out',
      why: 'A snug N95 blocks most fine particles.',
    },
  ],
  aqi: { index: 220, band: 'poor', label: 'Poor', dominant: 'pm25', partial: false },
};

const ADVICE_RULES: AdviceResponse = {
  ...ADVICE_AI,
  source: 'rules',
  summary: 'Air quality is Poor right now.',
};

function seedStorage() {
  localStorage.setItem('saans:place', JSON.stringify(DELHI));
  localStorage.setItem('saans:profile', JSON.stringify(PROFILE));
}

function renderToday(language: 'en' | 'hi' = 'en', seed = true) {
  if (seed) seedStorage();
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <I18nProvider language={language}>
          <Today />
        </I18nProvider>
      </AppStateProvider>
    </MemoryRouter>,
  );
}

describe('Today dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    clearAdviceCache();
    document.documentElement.setAttribute('data-motion', 'off');
    document.documentElement.removeAttribute('data-band');
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    clearAdviceCache();
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.removeAttribute('data-band');
  });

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

  it('renders partial data note, dose card, windows, worst hours, and sparkline/table toggle', async () => {
    const air = makeAir(100, { pm10: null, no2: null, so2: null, o3: null, co: null });
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ data: air }));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);

    const { container } = renderToday();
    expect(screen.getByText(/Partial data/i)).toBeDefined();
    expect(screen.getByRole('heading', { name: /Going out now vs in your best window/i })).toBeDefined();
    expect(screen.getByText(/today 06:00 to 07:00, PM2.5 18/i)).toBeDefined();
    expect(screen.getByText(/today 16:00, PM2.5 250/i)).toBeDefined();
    expect(container.querySelector('svg.hour-sparkline')).not.toBeNull();
    expect(container.querySelector('[style]')).toBeNull();

    const toggle = screen.getByRole('button', { name: 'View as table' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('table')).toBeDefined();
    expect(screen.getByText(/Hourly air quality for the next 24 hours/i)).toBeDefined();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('svg.hour-sparkline')).not.toBeNull();

    await waitFor(() => {
      expect(screen.getByText('Written by AI from our verified numbers')).toBeDefined();
    });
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

  it('renders advice loading skeleton without blocking ring, and rules-source label', async () => {
    let resolveAdvice!: (v: AdviceResponse) => void;
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({}));
    vi.spyOn(api, 'getAdvice').mockImplementation(
      () => new Promise<AdviceResponse>((res) => { resolveAdvice = res; }),
    );

    renderToday();
    // Ring and strip are already visible while advice loads
    expect(screen.getByText('Poor')).toBeDefined();
    expect(screen.getByText(/Loading personalised advice/i)).toBeDefined();

    resolveAdvice(ADVICE_RULES);
    await waitFor(() => {
      expect(screen.getByText('Generated by rules, AI unavailable')).toBeDefined();
    });
    expect(screen.getByText(/Not medical advice/i)).toBeDefined();
  });

  it('handles advice error without saved advice (shows Retry) and with saved advice (shows saved earlier)', async () => {
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({}));
    const spy = vi.spyOn(api, 'getAdvice')
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce(ADVICE_AI);

    const first = renderToday();
    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/Network error/i);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText(ADVICE_AI.summary)).toBeDefined();
    });
    expect(spy).toHaveBeenCalledTimes(2);
    first.unmount();

    // Now test error WITH saved advice in saans:last-advice
    clearAdviceCache();
    const key = buildAdviceKey(DELHI, PROFILE, 'en');
    localStorage.setItem('saans:last-advice', JSON.stringify({
      key,
      savedAt: Date.now() - 60_000,
      data: ADVICE_RULES,
    }));
    vi.spyOn(api, 'getAdvice').mockRejectedValueOnce(new Error('offline'));

    renderToday();
    await waitFor(() => {
      expect(screen.getByText(/Saved earlier/i)).toBeDefined();
    });
    expect(screen.getByText(ADVICE_RULES.summary)).toBeDefined();
  });

  it('renders Hindi strings when language is switched to hi', async () => {
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({}));
    const adviceHi: AdviceResponse = {
      ...ADVICE_AI,
      language: 'hi',
      summary: 'आज दिल्ली में हवा खराब है।',
      tips: ['सुबह 06:00 से 07:00 के बीच बाहर निकलें।'],
      actions: [
        { id: 'n95-wear', category: 'health', title: 'बाहर जाते समय N95 पहनें', why: 'यह बारीक कण रोकता है।' },
      ],
    };
    vi.spyOn(api, 'getAdvice').mockResolvedValue(adviceHi);

    renderToday('hi');
    expect(screen.getByRole('heading', { level: 1, name: 'Delhi में आज' })).toBeDefined();
    expect(screen.getByText('खराब')).toBeDefined();
    expect(screen.getByText('मॉडल अनुमान (CAMS), ज़मीनी सेंसर नहीं')).toBeDefined();
    expect(screen.getByText('तालिका के रूप में देखें')).toBeDefined();
    await waitFor(() => {
      expect(screen.getByText(adviceHi.summary)).toBeDefined();
    });
    expect(screen.getByText(/चिकित्सीय सलाह नहीं/i)).toBeDefined();
  });

  it('shows empty window/hour messages when no clean windows or hourly pm25 exist', async () => {
    const hours = makeHours(100, { pm25: null, pm10: 80 });
    const air: AirResponse = {
      hours,
      nowIndex: 24,
      usAqi: null,
      observedAt: '2026-11-21T00:00',
      dataAgeHours: 0.2,
    };
    vi.spyOn(useAirModule, 'useAir').mockReturnValue(makeUseAirState({ data: air }));
    vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_AI);

    renderToday();
    expect(screen.getByText(/No clean window found/i)).toBeDefined();
    expect(screen.getByText(/No hourly PM2.5 readings available/i)).toBeDefined();
    expect(screen.queryByRole('heading', { name: /Going out now vs in your best window/i })).toBeNull();
    await waitFor(() => {
      expect(screen.getByText(ADVICE_AI.summary)).toBeDefined();
    });
  });
});

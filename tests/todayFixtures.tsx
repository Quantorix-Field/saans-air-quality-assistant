import { vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { HourlyPoint } from '../shared/domain/types.js';
import type { AdviceResponse, AirResponse, Place } from '../shared/schemas.js';
import { AppStateProvider } from '../src/app/AppState.js';
import { clearAdviceCache } from '../src/data/useAdvice.js';
import type { UseAirResult } from '../src/data/useAir.js';
import { Today } from '../src/features/today/Today.js';
import { I18nProvider } from '../src/i18n/index.js';

export const DELHI: Place = {
  name: 'Delhi',
  region: 'Delhi',
  country: 'India',
  lat: 28.61,
  lon: 77.21,
};

export const PROFILE = {
  ageGroup: 'adult' as const,
  conditions: [] as ('asthmaCopd' | 'heart' | 'pregnancy')[],
  commuteMode: 'metro' as const,
  hasPurifier: false,
  hasN95: true,
  outdoorHours: { start: 5, end: 21 },
};

export function makeHours(pm25: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint[] {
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

export function makeAir(pm25 = 100, overrides: Partial<HourlyPoint> = {}): AirResponse {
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

export function makeUseAirState(partial: Partial<UseAirResult>): UseAirResult {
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

export const ADVICE_AI: AdviceResponse = {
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

export const ADVICE_RULES: AdviceResponse = {
  ...ADVICE_AI,
  source: 'rules',
  summary: 'Air quality is Poor right now.',
};

function seedStorage() {
  localStorage.setItem('saans:place', JSON.stringify(DELHI));
  localStorage.setItem('saans:profile', JSON.stringify(PROFILE));
}

export function renderToday(language: 'en' | 'hi' = 'en', seed = true) {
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

export function resetTodayEnv(): void {
  localStorage.clear();
  clearAdviceCache();
  document.documentElement.setAttribute('data-motion', 'off');
  document.documentElement.removeAttribute('data-band');
  vi.restoreAllMocks();
}

export function cleanupTodayEnv(): void {
  localStorage.clear();
  clearAdviceCache();
  document.documentElement.removeAttribute('data-motion');
  document.documentElement.removeAttribute('data-band');
}

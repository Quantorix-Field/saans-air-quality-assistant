import type { HourlyPoint } from '../shared/domain/types.js';
import type { AdviceResponse, AirResponse, Place } from '../shared/schemas.js';

export const DELHI_PLACE: Place = {
  name: 'Delhi',
  region: 'Delhi',
  country: 'India',
  lat: 28.61,
  lon: 77.21,
};

export const DEFAULT_PROFILE = {
  ageGroup: 'adult' as const,
  conditions: [] as ('asthmaCopd' | 'heart' | 'pregnancy')[],
  commuteMode: 'metro' as const,
  hasPurifier: false,
  hasN95: false,
  outdoorHours: { start: 5, end: 21 },
};

export function make72HourAirFixture(): AirResponse {
  const start = Date.UTC(2026, 10, 20, 0, 0);
  const hours: HourlyPoint[] = Array.from({ length: 72 }, (_, i) => {
    const d = new Date(start + i * 3_600_000);
    const hour = d.getUTCHours();
    const isCleanMorning = hour >= 6 && hour <= 8;
    const isDirtyEvening = hour >= 18 && hour <= 20;
    const pm25 = isCleanMorning ? 28 : isDirtyEvening ? 185 : 102;
    return {
      time: d.toISOString().slice(0, 16),
      pm25,
      pm10: pm25 + 35,
      no2: 38,
      so2: 14,
      o3: 42,
      co: 650,
    };
  });

  // Include a realistic single-hour gap in the forecast
  hours[27] = { ...hours[27]!, pm25: null, pm10: null };

  return {
    hours,
    nowIndex: 24,
    usAqi: 175,
    observedAt: hours[24]!.time,
    dataAgeHours: 0.2,
  };
}

export const AIR_FIXTURE: AirResponse = make72HourAirFixture();

export const SINGLE_POINT_AIR: AirResponse = {
  hours: [
    {
      time: '2026-11-20T06:00',
      pm25: 35,
      pm10: 55,
      no2: 20,
      so2: 10,
      o3: 30,
      co: 400,
    },
  ],
  nowIndex: 0,
  usAqi: 75,
  observedAt: '2026-11-20T06:00',
  dataAgeHours: 0.1,
};

export const ADVICE_AI_FIXTURE: AdviceResponse = {
  source: 'ai',
  language: 'en',
  summary: 'Air quality in Delhi is Poor right now. Plan outdoor errands for 06:00 to 07:00.',
  tips: [
    'Go out between 06:00 and 07:00 when PM2.5 drops near 28.',
    'Keep doors and windows closed during evening traffic peaks.',
  ],
  actions: [
    {
      id: 'go-out-today',
      category: 'outdoor',
      title: 'Best time outside today: 06:00 to 07:00',
      why: 'This is the cleanest stretch in your preferred hours.',
    },
    {
      id: 'n95-get',
      category: 'health',
      title: 'Keep an N95 mask for outings',
      why: 'Cloth masks and scarves filter very little fine dust.',
    },
  ],
  aqi: {
    index: 235,
    band: 'poor',
    label: 'Poor',
    dominant: 'pm25',
    partial: false,
  },
};

export const ADVICE_RULES_FIXTURE: AdviceResponse = {
  ...ADVICE_AI_FIXTURE,
  source: 'rules',
  summary: 'Air quality is Poor right now (index 235). Your caution level is 3 out of 5.',
};

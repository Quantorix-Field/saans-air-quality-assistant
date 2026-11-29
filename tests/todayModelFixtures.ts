import type { HourlyPoint } from '../shared/domain/types.js';
import type { TodayProfile } from '../src/features/today/todayModel.js';

export const BASE_PROFILE: TodayProfile = {
  ageGroup: 'adult',
  conditions: [],
  commuteMode: 'metro',
  hasPurifier: false,
  hasN95: false,
  outdoorHours: { start: 5, end: 21 },
};

export function makeHours(count: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint[] {
  const startMs = Date.UTC(2026, 10, 20, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(startMs + i * 3_600_000);
    return {
      time: d.toISOString().slice(0, 16),
      pm25: 45,
      pm10: 70,
      no2: 30,
      so2: 12,
      o3: 35,
      co: 400,
      ...overrides,
    };
  });
}

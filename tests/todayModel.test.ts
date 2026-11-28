import { describe, expect, it } from 'vitest';
import type { HourlyPoint, Language } from '../shared/domain/types.js';
import type { AirResponse } from '../shared/schemas.js';
import { buildTodayModel, type TodayProfile } from '../src/features/today/todayModel.js';

const BASE_PROFILE: TodayProfile = {
  ageGroup: 'adult',
  conditions: [],
  commuteMode: 'metro',
  hasPurifier: false,
  hasN95: false,
  outdoorHours: { start: 5, end: 21 },
};

function makeHours(count: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint[] {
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

describe('buildTodayModel', () => {
  it.each<{
    label: string;
    pm25: number;
    pm10: number;
    profile: TodayProfile;
    language: Language;
    expectedBand: string;
    expectedLabel: string;
    expectedTier: number;
  }>([
    {
      label: 'good air for healthy adult in English',
      pm25: 15,
      pm10: 30,
      profile: BASE_PROFILE,
      language: 'en',
      expectedBand: 'good',
      expectedLabel: 'Good',
      expectedTier: 0,
    },
    {
      label: 'poor air for child with asthma in Hindi',
      pm25: 100,
      pm10: 120,
      profile: { ...BASE_PROFILE, ageGroup: 'child', conditions: ['asthmaCopd'] },
      language: 'hi',
      expectedBand: 'poor',
      expectedLabel: 'खराब',
      expectedTier: 5,
    },
    {
      label: 'moderate air for senior with no conditions',
      pm25: 75,
      pm10: 100,
      profile: { ...BASE_PROFILE, ageGroup: 'senior' },
      language: 'en',
      expectedBand: 'moderate',
      expectedLabel: 'Moderate',
      expectedTier: 3,
    },
  ])('$label', ({ pm25, pm10, profile, language, expectedBand, expectedLabel, expectedTier }) => {
    const hours = makeHours(72, { pm25, pm10 });
    const air: AirResponse = {
      hours,
      nowIndex: 24,
      usAqi: 145,
      observedAt: hours[24]!.time,
      dataAgeHours: 0.2,
    };
    const model = buildTodayModel(air, profile, language);
    expect(model.naqi?.band.key).toBe(expectedBand);
    expect(model.bandLabel).toBe(expectedLabel);
    expect(model.tier).toBe(expectedTier);
    expect(model.partial).toBe(false);
    expect(model.usAqi).toBe(145);
    expect(model.observedTimeLabel).toBe('00:00');
  });

  it('sets partial flag when fewer than 3 pollutants exist', () => {
    const hours = makeHours(48, { pm25: 45, pm10: null, no2: null, so2: null, o3: null, co: null });
    const air: AirResponse = {
      hours,
      nowIndex: 24,
      usAqi: null,
      observedAt: '2026-11-21T06:30',
      dataAgeHours: 0.5,
    };
    const model = buildTodayModel(air, BASE_PROFILE, 'en');
    expect(model.partial).toBe(true);
    expect(model.naqi?.dominant).toBe('pm25');
    expect(model.usAqi).toBeNull();
    expect(model.observedTimeLabel).toBe('06:30');
  });

  it('keeps next 24h points with null gaps, best windows, worst hours, and dose comparison', () => {
    const hours = makeHours(72, { pm25: 100, pm10: 110 });
    // Now at index 24 (2026-11-21T00:00). Put null gap at 26, clean hours at 30..32 (06:00-08:00), dirty at 40 (16:00).
    hours[26] = { ...hours[26]!, pm25: null, pm10: null };
    hours[30] = { ...hours[30]!, pm25: 20, pm10: 30 };
    hours[31] = { ...hours[31]!, pm25: 25, pm10: 35 };
    hours[32] = { ...hours[32]!, pm25: 30, pm10: 40 };
    hours[40] = { ...hours[40]!, pm25: 220, pm10: 250 };

    const air: AirResponse = {
      hours,
      nowIndex: 24,
      usAqi: 180,
      observedAt: '2026-11-21T00:00',
      dataAgeHours: 0.1,
    };
    const model = buildTodayModel(air, { ...BASE_PROFILE, hasN95: true }, 'en');

    expect(model.next24Hours).toHaveLength(24);
    expect(model.next24Hours[0]?.isNow).toBe(true);
    expect(model.next24Hours[0]?.timeLabel).toBe('00:00');
    expect(model.next24Hours[2]).toMatchObject({
      timeLabel: '02:00',
      index: null,
      band: null,
      bandLabel: null,
      pm25: null,
      isNow: false,
    });
    expect(model.bestWindows).toHaveLength(3);
    expect(model.bestWindows[0]).toMatchObject({
      day: 'today',
      from: '06:00',
      to: '07:00',
      meanPm25: 20,
    });
    expect(model.worstHours[0]).toMatchObject({
      day: 'today',
      timeLabel: '16:00',
      pm25: 220,
    });
    // Dose with N95 (0.3), walk (20 L/min), 60 min: now 100 -> 36 ug, best 20 -> 7.2 ug
    expect(model.dose).toEqual({
      nowUg: 36,
      bestUg: 7.2,
      savedUg: 28.8,
      savedPercent: 80,
    });
  });

  it('scales child dose and returns null dose when pm25 now is missing or no window exists', () => {
    const hours = makeHours(72, { pm25: 100 });
    hours[24] = { ...hours[24]!, pm25: null };
    const airMissingNow: AirResponse = {
      hours,
      nowIndex: 24,
      usAqi: null,
      observedAt: '2026-11-21T00:00',
      dataAgeHours: 0,
    };
    expect(buildTodayModel(airMissingNow, BASE_PROFILE, 'en').dose).toBeNull();

    const hoursNoWindow = makeHours(72, { pm25: 100 });
    const airOutsideHours: AirResponse = {
      hours: hoursNoWindow.slice(0, 26), // 24 is 00:00, 25 is 01:00
      nowIndex: 24,
      usAqi: null,
      observedAt: '2026-11-21T00:00',
      dataAgeHours: 0,
    };
    expect(
      buildTodayModel(airOutsideHours, { ...BASE_PROFILE, outdoorHours: { start: 8, end: 18 } }, 'en').dose,
    ).toBeNull();

    // Child without N95: 20 * 0.6 = 12 L/min -> 0.72 m3/h
    const childHours = makeHours(72, { pm25: 100 });
    childHours[30] = { ...childHours[30]!, pm25: 50 };
    const childModel = buildTodayModel(
      { hours: childHours, nowIndex: 24, usAqi: null, observedAt: '2026-11-21T00:00', dataAgeHours: 0 },
      { ...BASE_PROFILE, ageGroup: 'child', hasN95: false },
      'en',
    );
    expect(childModel.dose).toEqual({
      nowUg: 72,
      bestUg: 36,
      savedUg: 36,
      savedPercent: 50,
    });
  });

  it('labels tomorrow and later windows accurately', () => {
    const hours = makeHours(72, { pm25: 120 });
    hours[30] = { ...hours[30]!, pm25: 30 }; // 2026-11-21 06:00 (tomorrow relative to 2026-11-20)
    hours[54] = { ...hours[54]!, pm25: 20 }; // 2026-11-22 06:00 (later relative to 2026-11-20)
    const air: AirResponse = {
      hours,
      nowIndex: 10, // 2026-11-20T10:00
      usAqi: 150,
      observedAt: '2026-11-20T10:00',
      dataAgeHours: 0.1,
    };
    const model = buildTodayModel(air, BASE_PROFILE, 'en');
    expect(model.bestWindows[0]?.day).toBe('later');
    expect(model.bestWindows[1]?.day).toBe('tomorrow');
  });

  it('handles sparse data without throwing (single point, all nulls, out-of-bounds nowIndex)', () => {
    const singlePoint: AirResponse = {
      hours: [{ time: '2026-11-20T10:00', pm25: 40, pm10: 60, no2: 20, so2: 10, o3: 30, co: 400 }],
      nowIndex: 0,
      usAqi: 70,
      observedAt: '2026-11-20T10:00',
      dataAgeHours: 0.1,
    };
    const singleModel = buildTodayModel(singlePoint, BASE_PROFILE, 'en');
    expect(singleModel.naqi).toBeNull();
    expect(singleModel.tier).toBeNull();
    expect(singleModel.bandLabel).toBeNull();
    expect(singleModel.next24Hours).toHaveLength(1);
    expect(singleModel.bestWindows).toHaveLength(1);
    expect(singleModel.dose).not.toBeNull();

    const allNulls: AirResponse = {
      hours: makeHours(24, { pm25: null, pm10: null, no2: null, so2: null, o3: null, co: null }),
      nowIndex: 12,
      usAqi: null,
      observedAt: '2026-11-20T12:00',
      dataAgeHours: 1,
    };
    const nullModel = buildTodayModel(allNulls, BASE_PROFILE, 'en');
    expect(nullModel.naqi).toBeNull();
    expect(nullModel.next24Hours).toHaveLength(12);
    expect(nullModel.next24Hours.every((p) => p.index === null && p.band === null)).toBe(true);
    expect(nullModel.bestWindows).toEqual([]);
    expect(nullModel.worstHours).toEqual([]);
    expect(nullModel.dose).toBeNull();

    const badIndex: AirResponse = {
      hours: singlePoint.hours,
      nowIndex: 99,
      usAqi: null,
      observedAt: 'short',
      dataAgeHours: 0,
    };
    const badModel = buildTodayModel(badIndex, BASE_PROFILE, 'en');
    expect(badModel.naqi).toBeNull();
    expect(badModel.next24Hours).toEqual([]);
    expect(badModel.observedTimeLabel).toBe('short');
  });
});

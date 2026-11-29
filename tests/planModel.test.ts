import { describe, expect, it } from 'vitest';
import type { AirResponse } from '../shared/schemas.js';
import {
  buildPlanModel,
  DEFAULT_PLAN_CHOICE,
  PLAN_ACTIVITIES,
  PLAN_MINUTES,
  type PlanChoice,
} from '../src/features/plan/planModel.js';
import { BASE_PROFILE, makeHours } from './todayModelFixtures.js';

/** 72 hours from 2026-11-20T00:00. Index 24 is "now" (2026-11-21 00:00) and PM2.5 is 100 unless set below. */
function makeAir(): AirResponse {
  const hours = makeHours(72, { pm25: 100, pm10: 120 });
  hours[30] = { ...hours[30]!, pm25: 20 };
  hours[31] = { ...hours[31]!, pm25: 24 };
  hours[40] = { ...hours[40]!, pm25: 260 };
  return { hours, nowIndex: 24, usAqi: 160, observedAt: hours[24]!.time, dataAgeHours: 0.2 };
}

const choice = (minutes: PlanChoice['minutes'], activity: PlanChoice['activity'] = 'walk'): PlanChoice => ({
  minutes,
  activity,
});

describe('plan choices', () => {
  it('offers ascending outing lengths and three activities', () => {
    expect([...PLAN_MINUTES]).toEqual([30, 60, 90, 120, 180]);
    expect([...PLAN_ACTIVITIES]).toEqual(['walk', 'cycle', 'run']);
    expect(DEFAULT_PLAN_CHOICE).toEqual({ minutes: 60, activity: 'walk' });
  });
});

describe('buildPlanModel windows', () => {
  it('ranks the three cleanest one-hour windows inside outdoor hours', () => {
    const model = buildPlanModel(makeAir(), BASE_PROFILE, choice(60));
    expect(model.windows.map((w) => [w.from, w.to, w.meanPm25, w.day])).toEqual([
      ['06:00', '07:00', 20, 'today'],
      ['07:00', '08:00', 24, 'today'],
      ['05:00', '06:00', 100, 'today'],
    ]);
  });

  it('finds the clean hour tomorrow when it beats today', () => {
    const air = makeAir();
    air.hours[30] = { ...air.hours[30]!, pm25: 100 };
    air.hours[31] = { ...air.hours[31]!, pm25: 100 };
    air.hours[54] = { ...air.hours[54]!, pm25: 10 };
    const model = buildPlanModel(air, BASE_PROFILE, choice(60));
    expect(model.windows[0]).toMatchObject({ from: '06:00', to: '07:00', day: 'tomorrow', meanPm25: 10 });
  });

  it('uses longer windows for longer outings', () => {
    const model = buildPlanModel(makeAir(), BASE_PROFILE, choice(120));
    expect(model.windowHours).toBe(2);
    expect(model.windows[0]).toMatchObject({ from: '06:00', to: '08:00', meanPm25: 22 });
    expect(model.windows).toHaveLength(3);
  });

  it.each<{ minutes: PlanChoice['minutes']; hours: number }>([
    { minutes: 30, hours: 1 },
    { minutes: 60, hours: 1 },
    { minutes: 90, hours: 2 },
    { minutes: 120, hours: 2 },
    { minutes: 180, hours: 3 },
  ])('spans $hours whole hours for $minutes minutes', ({ minutes, hours }) => {
    expect(buildPlanModel(makeAir(), BASE_PROFILE, choice(minutes)).windowHours).toBe(hours);
  });

  it('lists the worst hours with their day', () => {
    const model = buildPlanModel(makeAir(), BASE_PROFILE, choice(60));
    expect(model.worstHours[0]).toMatchObject({ timeLabel: '16:00', pm25: 260, day: 'today' });
    expect(model.worstHours).toHaveLength(3);
  });

  it('finds no window when the outdoor hours are shorter than the outing', () => {
    const profile = { ...BASE_PROFILE, outdoorHours: { start: 5, end: 6 } };
    const model = buildPlanModel(makeAir(), profile, choice(120));
    expect(model.windows).toEqual([]);
    expect(model.dose).toBeNull();
  });
});

describe('buildPlanModel dose', () => {
  it('compares a walk now with the best window', () => {
    const model = buildPlanModel(makeAir(), BASE_PROFILE, choice(60));
    expect(model.pm25Now).toBe(100);
    expect(model.whoMultiple).toBe(6.7);
    expect(model.dose).toEqual({ nowUg: 120, bestUg: 24, savedUg: 96, savedPercent: 80 });
  });

  it('breathes harder when cycling', () => {
    const model = buildPlanModel(makeAir(), BASE_PROFILE, choice(60, 'cycle'));
    expect(model.dose).toEqual({ nowUg: 210, bestUg: 42, savedUg: 168, savedPercent: 80 });
  });

  it('counts an N95 mask from the profile', () => {
    const model = buildPlanModel(makeAir(), { ...BASE_PROFILE, hasN95: true }, choice(60));
    expect(model.dose).toEqual({ nowUg: 36, bestUg: 7.2, savedUg: 28.8, savedPercent: 80 });
  });

  it('scales a child down', () => {
    const model = buildPlanModel(makeAir(), { ...BASE_PROFILE, ageGroup: 'child' }, choice(60));
    expect(model.dose?.nowUg).toBe(72);
  });

  it('has no dose without a current reading', () => {
    const air = makeAir();
    air.hours[24] = { ...air.hours[24]!, pm25: null };
    const model = buildPlanModel(air, BASE_PROFILE, choice(60));
    expect(model.pm25Now).toBeNull();
    expect(model.whoMultiple).toBeNull();
    expect(model.dose).toBeNull();
    expect(model.windows.length).toBeGreaterThan(0);
  });

  it('does not throw when the current hour is outside the data', () => {
    const air = { ...makeAir(), nowIndex: 500 };
    const model = buildPlanModel(air, BASE_PROFILE, choice(60));
    expect(model.pm25Now).toBeNull();
    expect(model.windows).toEqual([]);
    expect(model.worstHours).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { ASSUMPTION_LIST, TRAVEL_SPEED_KMH } from '../../shared/domain/assumptions.js';
import { commuteTripDose, tripMinutes } from '../../shared/domain/impact.js';

describe('tripMinutes', () => {
  it.each<{ mode: Parameters<typeof tripMinutes>[1]; km: number; minutes: number }>([
    { mode: 'walk', km: 10, minutes: 120 },
    { mode: 'cycle', km: 10, minutes: 40 },
    { mode: 'bus', km: 10, minutes: 40 },
    { mode: 'carPetrol', km: 10, minutes: 30 },
    { mode: 'carDiesel', km: 10, minutes: 30 },
    { mode: 'twoWheeler', km: 10, minutes: 24 },
    { mode: 'eTwoWheeler', km: 10, minutes: 24 },
    { mode: 'metro', km: 10, minutes: 20 },
  ])('takes $minutes minutes for $km km by $mode', ({ mode, km, minutes }) => {
    expect(tripMinutes(km, mode)).toBe(minutes);
  });

  it('rounds to whole minutes', () => {
    expect(tripMinutes(3, 'bus')).toBe(12);
    expect(tripMinutes(1, 'carPetrol')).toBe(3);
    expect(tripMinutes(0.7, 'metro')).toBe(1);
  });

  it('is zero when there is no trip', () => {
    expect(tripMinutes(12, 'workFromHome')).toBe(0);
    expect(tripMinutes(0, 'walk')).toBe(0);
  });

  it('clamps bad distances', () => {
    expect(tripMinutes(-4, 'walk')).toBe(0);
    expect(tripMinutes(Number.NaN, 'walk')).toBe(0);
    expect(tripMinutes(900, 'carPetrol')).toBe(600);
  });

  it('keeps faster modes quicker', () => {
    expect(TRAVEL_SPEED_KMH.walk).toBeLessThan(TRAVEL_SPEED_KMH.cycle);
    expect(TRAVEL_SPEED_KMH.cycle).toBeLessThan(TRAVEL_SPEED_KMH.metro);
  });
});

describe('commuteTripDose', () => {
  it('gives each mode its own travel time', () => {
    expect(commuteTripDose(100, 10, 'carPetrol', 'cycle')).toEqual({
      fromUg: 48,
      toUg: 280,
      deltaUg: 232,
      fromMinutes: 30,
      toMinutes: 40,
    });
  });

  it('shows walking in dirty air as a higher dose than the metro', () => {
    const result = commuteTripDose(100, 5, 'metro', 'walk');
    expect(result).toEqual({ fromUg: 16, toUg: 240, deltaUg: 224, fromMinutes: 10, toMinutes: 60 });
  });

  it('scales a child down by the breathing factor', () => {
    const adult = commuteTripDose(100, 5, 'metro', 'walk');
    const child = commuteTripDose(100, 5, 'metro', 'walk', true);
    expect(child.toUg).toBeCloseTo(adult.toUg * 0.6, 1);
    expect(child.fromUg).toBeCloseTo(adult.fromUg * 0.6, 1);
  });

  it('shows no change for the same mode', () => {
    expect(commuteTripDose(80, 7, 'bus', 'bus').deltaUg).toBe(0);
  });

  it('shows a lower dose when switching to work from home', () => {
    const result = commuteTripDose(100, 10, 'carPetrol', 'workFromHome');
    expect(result.toUg).toBe(0);
    expect(result.toMinutes).toBe(0);
    expect(result.deltaUg).toBe(-48);
  });

  it('is zero in clean or missing air', () => {
    expect(commuteTripDose(0, 10, 'carPetrol', 'walk')).toEqual({
      fromUg: 0,
      toUg: 0,
      deltaUg: 0,
      fromMinutes: 30,
      toMinutes: 120,
    });
  });
});

describe('travel speed assumption', () => {
  it('is listed on the "How we estimate" page data', () => {
    const entry = ASSUMPTION_LIST.find((item) => item.id === 'speed');
    expect(entry?.value).toContain('metro 30');
    expect(entry?.value).toContain('walk 5');
  });
});

import { describe, expect, it } from 'vitest';
import {
  buildGreenerModel,
  defaultGreenerChoice,
  FROM_MODES,
  KM_OPTIONS,
  pickOption,
  type GreenerChoice,
} from '../src/features/greener/greenerModel.js';
import { makeAir, PROFILE } from './todayFixtures.js';

const CAR_TO_METRO: GreenerChoice = { km: 10, daysPerWeek: 5, from: 'carPetrol', to: 'metro' };
const CAR_TO_CYCLE: GreenerChoice = { ...CAR_TO_METRO, to: 'cycle' };

function withoutNowReading() {
  const air = makeAir();
  return { ...air, hours: air.hours.map((hour, i) => (i === air.nowIndex ? { ...hour, pm25: null } : hour)) };
}

describe('defaultGreenerChoice', () => {
  it('starts from the persons own commute and offers the metro as the alternative', () => {
    expect(defaultGreenerChoice('twoWheeler')).toEqual({ km: 10, daysPerWeek: 5, from: 'twoWheeler', to: 'metro' });
  });

  it('offers cycling to someone who already takes the metro', () => {
    expect(defaultGreenerChoice('metro')).toMatchObject({ from: 'metro', to: 'cycle' });
  });

  it('falls back to a petrol car when the commute is not something to switch away from', () => {
    expect(defaultGreenerChoice('walk').from).toBe('carPetrol');
    expect(defaultGreenerChoice('workFromHome').from).toBe('carPetrol');
  });
});

describe('pickOption', () => {
  it('finds the matching number or string, otherwise the fallback', () => {
    expect(pickOption(KM_OPTIONS, '15', 2)).toBe(15);
    expect(pickOption(KM_OPTIONS, 'abc', 2)).toBe(2);
    expect(pickOption(FROM_MODES, 'bus', 'carPetrol')).toBe('bus');
    expect(pickOption(FROM_MODES, 'walk', 'carPetrol')).toBe('carPetrol');
  });
});

describe('buildGreenerModel', () => {
  it('gives the climate figures without air data and leaves the dose empty', () => {
    const model = buildGreenerModel(undefined, PROFILE, { ...CAR_TO_METRO, km: 5, daysPerWeek: 3 });
    expect(model.impact).toMatchObject({ monthlyKm: 130, fromKgPerMonth: 20, toKgPerMonth: 3.9 });
    expect(model.impact).toMatchObject({ savedKgPerMonth: 16.1, savedLitresPerMonth: 8.7 });
    expect(model.dose).toBeNull();
  });

  it('shows a lower dose for a seated cleaner mode, with the same trip in the cleanest window', () => {
    const dose = buildGreenerModel(makeAir(), PROFILE, CAR_TO_METRO).dose;
    expect(dose?.trip).toMatchObject({ fromUg: 48, toUg: 32, deltaUg: -16, fromMinutes: 30, toMinutes: 20 });
    expect(dose?.clean?.window).toMatchObject({ day: 'today', from: '06:00', to: '07:00', meanPm25: 18 });
    expect(dose?.clean?.trip.toUg).toBe(5.8);
  });

  it('shows a higher dose for cycling in polluted air, and a lower one in the cleanest window', () => {
    const dose = buildGreenerModel(makeAir(), PROFILE, CAR_TO_CYCLE).dose;
    expect(dose?.trip).toMatchObject({ fromUg: 48, toUg: 280, deltaUg: 232, toMinutes: 40 });
    expect(dose?.clean?.trip.toUg).toBe(50.4);
  });

  it('lowers the dose for a child, whose lungs take in less air', () => {
    const child = { ...PROFILE, ageGroup: 'child' as const };
    expect(buildGreenerModel(makeAir(), child, CAR_TO_CYCLE).dose?.trip).toMatchObject({ fromUg: 28.8, toUg: 168 });
  });

  it('has no cleanest window when there is no trip to take', () => {
    const dose = buildGreenerModel(makeAir(), PROFILE, { ...CAR_TO_METRO, to: 'workFromHome' }).dose;
    expect(dose?.trip).toMatchObject({ toUg: 0, toMinutes: 0, deltaUg: -48 });
    expect(dose?.clean).toBeNull();
  });

  it('reports no change when both modes are the same', () => {
    const model = buildGreenerModel(makeAir(), PROFILE, { ...CAR_TO_METRO, from: 'metro' });
    expect(model.impact.savedKgPerMonth).toBe(0);
    expect(model.dose?.trip?.deltaUg).toBe(0);
  });

  it('has no current dose without a PM2.5 reading, but still finds a clean window', () => {
    const dose = buildGreenerModel(withoutNowReading(), PROFILE, CAR_TO_CYCLE).dose;
    expect(dose?.trip).toBeNull();
    expect(dose?.clean?.window.from).toBe('06:00');
  });
});

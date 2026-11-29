import {
  commuteImpact,
  commuteTripDose,
  tripMinutes,
  type CommuteImpact,
  type CommuteTripDose,
} from '../../../shared/domain/impact.js';
import type { CommuteMode } from '../../../shared/domain/types.js';
import { findWindows } from '../../../shared/domain/windows.js';
import type { AirResponse } from '../../../shared/schemas.js';
import { mapWindow, type TodayProfile, type TodayWindow } from '../today/todayModel.js';

/** Modes people travel by today. Walking and cycling are the alternatives, not the starting point. */
export const FROM_MODES = ['carPetrol', 'carDiesel', 'twoWheeler', 'bus', 'metro', 'eTwoWheeler'] as const satisfies readonly CommuteMode[];
export const TO_MODES = ['bus', 'metro', 'eTwoWheeler', 'cycle', 'walk', 'workFromHome'] as const satisfies readonly CommuteMode[];
export const KM_OPTIONS = [2, 5, 10, 15, 20, 30, 50] as const;
export const DAYS_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const;

export interface GreenerChoice {
  /** One-way distance in km. */
  km: number;
  daysPerWeek: number;
  from: CommuteMode;
  to: CommuteMode;
}

export interface CleanWindowDose {
  window: TodayWindow;
  trip: CommuteTripDose;
}

export interface GreenerDose {
  /** Dose in the air right now. Null when there is no PM2.5 reading. */
  trip: CommuteTripDose | null;
  /** The same trip in the cleanest window. Null when there is none. */
  clean: CleanWindowDose | null;
}

export interface GreenerModel {
  impact: CommuteImpact;
  /** Null until air data has loaded; the climate figures do not need it. */
  dose: GreenerDose | null;
}

/** Starts from the person's own commute when it is a mode they can switch away from. */
export function defaultGreenerChoice(commute: CommuteMode): GreenerChoice {
  const from = FROM_MODES.find((mode) => mode === commute) ?? 'carPetrol';
  return { km: 10, daysPerWeek: 5, from, to: from === 'metro' ? 'cycle' : 'metro' };
}

/** Returns the listed option that matches a form value, or the fallback. No casts needed. */
export function pickOption<T extends string | number>(list: readonly T[], value: string, fallback: T): T {
  return list.find((item) => String(item) === value) ?? fallback;
}

function currentPm25(air: AirResponse): number | null {
  const reading = air.hours[air.nowIndex]?.pm25;
  return reading !== null && reading !== undefined && Number.isFinite(reading) ? reading : null;
}

function cleanWindowDose(air: AirResponse, profile: TodayProfile, choice: GreenerChoice): CleanWindowDose | null {
  const minutes = tripMinutes(choice.km, choice.to);
  if (minutes === 0) return null;
  const [pick] = findWindows(air.hours, air.nowIndex, {
    durationMinutes: Math.min(180, Math.max(30, minutes)),
    startHour: profile.outdoorHours.start,
    endHour: profile.outdoorHours.end,
    maxResults: 1,
  });
  if (!pick) return null;
  const today = (air.hours[air.nowIndex]?.time ?? air.observedAt).slice(0, 10);
  const trip = commuteTripDose(pick.meanPm25, choice.km, choice.from, choice.to, profile.ageGroup === 'child');
  return { window: mapWindow(pick, today), trip };
}

/** Pure view model for the Greener page. Never throws on sparse or null data. */
export function buildGreenerModel(air: AirResponse | undefined, profile: TodayProfile, choice: GreenerChoice): GreenerModel {
  const impact = commuteImpact({ km: choice.km, daysPerWeek: choice.daysPerWeek, from: choice.from, to: choice.to });
  if (!air) return { impact, dose: null };
  const pm25 = currentPm25(air);
  const isChild = profile.ageGroup === 'child';
  const trip = pm25 === null ? null : commuteTripDose(pm25, choice.km, choice.from, choice.to, isChild);
  return { impact, dose: { trip, clean: cleanWindowDose(air, profile, choice) } };
}

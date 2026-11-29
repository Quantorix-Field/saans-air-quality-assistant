import { compareDose, guidelineMultiple, type DoseComparison } from '../../../shared/domain/dose.js';
import type { Activity } from '../../../shared/domain/types.js';
import { findWindows, windowLengthHours, worstHours } from '../../../shared/domain/windows.js';
import type { AirResponse } from '../../../shared/schemas.js';
import {
  mapWindow,
  mapWorst,
  type TodayProfile,
  type TodayWindow,
  type TodayWorstHour,
} from '../today/todayModel.js';

/** Outing lengths the person can plan for, in minutes. */
export const PLAN_MINUTES = [30, 60, 90, 120, 180] as const;
export type PlanMinutes = (typeof PLAN_MINUTES)[number];

/** Activities worth planning around; resting is not an outing. */
export const PLAN_ACTIVITIES = ['walk', 'cycle', 'run'] as const satisfies readonly Activity[];
export type PlanActivity = (typeof PLAN_ACTIVITIES)[number];

export interface PlanChoice {
  minutes: PlanMinutes;
  activity: PlanActivity;
}

export const DEFAULT_PLAN_CHOICE: PlanChoice = { minutes: 60, activity: 'walk' };

export interface PlanModel {
  /** Cleanest windows in the person's outdoor hours, best first. */
  windows: TodayWindow[];
  worstHours: TodayWorstHour[];
  /** Whole hours a window spans. Windows are whole hours, so 90 minutes needs two. */
  windowHours: number;
  pm25Now: number | null;
  /** How many times the WHO 24-hour PM2.5 guideline the air is right now. */
  whoMultiple: number | null;
  /** Dose for the chosen outing now versus in the best window. Null without a reading or a window. */
  dose: DoseComparison | null;
}

function localDate(air: AirResponse): string {
  return (air.hours[air.nowIndex]?.time ?? air.observedAt).slice(0, 10);
}

function planDose(
  pm25Now: number | null,
  best: TodayWindow | undefined,
  profile: TodayProfile,
  choice: PlanChoice,
): DoseComparison | null {
  if (pm25Now === null || !best) return null;
  return compareDose(
    {
      activity: choice.activity,
      minutes: choice.minutes,
      mask: profile.hasN95 ? 'n95' : 'none',
      isChild: profile.ageGroup === 'child',
    },
    pm25Now,
    best.meanPm25,
  );
}

/** Pure view model for the Plan page. Never throws on sparse or null data. */
export function buildPlanModel(air: AirResponse, profile: TodayProfile, choice: PlanChoice): PlanModel {
  const today = localDate(air);
  const { start, end } = profile.outdoorHours;
  const windows = findWindows(air.hours, air.nowIndex, {
    durationMinutes: choice.minutes,
    startHour: start,
    endHour: end,
    maxResults: 3,
  }).map((pick) => mapWindow(pick, today));
  const worst = worstHours(air.hours, air.nowIndex, 3, start, end).map((pick) => mapWorst(pick, today));
  const reading = air.hours[air.nowIndex]?.pm25;
  const pm25Now = reading !== null && reading !== undefined && Number.isFinite(reading) ? reading : null;

  return {
    windows,
    worstHours: worst,
    windowHours: windowLengthHours(choice.minutes),
    pm25Now,
    whoMultiple: pm25Now === null ? null : guidelineMultiple(pm25Now),
    dose: planDose(pm25Now, windows[0], profile, choice),
  };
}

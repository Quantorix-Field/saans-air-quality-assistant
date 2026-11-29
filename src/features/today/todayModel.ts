import { BAND_LABELS } from '../../../shared/domain/bandLabels.js';
import { type Band, bandForIndex } from '../../../shared/domain/bands.js';
import { compareDose, type DoseComparison } from '../../../shared/domain/dose.js';
import { computeNaqi, hourlyIndex, type NaqiResult } from '../../../shared/domain/naqi.js';
import { personalTier } from '../../../shared/domain/risk.js';
import type { Language, Profile } from '../../../shared/domain/types.js';
import { dayOffset, findWindows, worstHours, type HourPick, type WindowPick } from '../../../shared/domain/windows.js';
import type { AirResponse } from '../../../shared/schemas.js';

export type TodayProfile = Omit<Profile, 'language'>;
export type RelativeDay = 'today' | 'tomorrow' | 'later';

export interface NextHourPoint {
  time: string;
  timeLabel: string;
  index: number | null;
  band: Band | null;
  bandLabel: string | null;
  pm25: number | null;
  isNow: boolean;
}

export interface TodayWindow {
  startIndex: number;
  endIndex: number;
  date: string;
  day: RelativeDay;
  from: string;
  to: string;
  meanPm25: number;
}

export interface TodayWorstHour {
  index: number;
  date: string;
  day: RelativeDay;
  timeLabel: string;
  pm25: number;
}

export interface TodayModel {
  naqi: NaqiResult | null;
  bandLabel: string | null;
  partial: boolean;
  tier: number | null;
  usAqi: number | null;
  next24Hours: NextHourPoint[];
  bestWindows: TodayWindow[];
  worstHours: TodayWorstHour[];
  dose: DoseComparison | null;
  observedTimeLabel: string;
}

const clock = (hour: number): string => `${String(hour % 24).padStart(2, '0')}:00`;

function sliceTime(iso: string): string {
  return iso.length >= 16 ? iso.slice(11, 16) : iso;
}

function toRelativeDay(today: string, date: string): RelativeDay {
  if (!today || !date) return 'today';
  const offset = dayOffset(today, date);
  if (offset === 0) return 'today';
  if (offset === 1) return 'tomorrow';
  return 'later';
}

function mapNext24Hours(air: AirResponse, language: Language): NextHourPoint[] {
  if (air.nowIndex < 0 || air.nowIndex >= air.hours.length) return [];
  return air.hours.slice(air.nowIndex, air.nowIndex + 24).map((point, idx) => {
    const index = hourlyIndex(point);
    const band = index !== null ? bandForIndex(index) : null;
    return {
      time: point.time,
      timeLabel: sliceTime(point.time),
      index,
      band,
      bandLabel: band ? BAND_LABELS[language][band.key] : null,
      pm25: point.pm25,
      isNow: idx === 0,
    };
  });
}

export function mapWindow(pick: WindowPick, todayDate: string): TodayWindow {
  return {
    startIndex: pick.startIndex,
    endIndex: pick.endIndex,
    date: pick.date,
    day: toRelativeDay(todayDate, pick.date),
    from: clock(pick.startHour),
    to: clock(pick.endHour),
    meanPm25: pick.meanPm25,
  };
}

export function mapWorst(pick: HourPick, todayDate: string): TodayWorstHour {
  return {
    index: pick.index,
    date: pick.date,
    day: toRelativeDay(todayDate, pick.date),
    timeLabel: clock(pick.hour),
    pm25: pick.pm25,
  };
}

function buildDose(
  pm25Now: number | null | undefined,
  bestWindow: TodayWindow | undefined,
  profile: TodayProfile,
): DoseComparison | null {
  if (pm25Now === null || pm25Now === undefined || !Number.isFinite(pm25Now) || !bestWindow) {
    return null;
  }
  return compareDose(
    {
      activity: 'walk',
      minutes: 60,
      mask: profile.hasN95 ? 'n95' : 'none',
      isChild: profile.ageGroup === 'child',
    },
    pm25Now,
    bestWindow.meanPm25,
  );
}

/** Pure view model for the Today dashboard. Never throws on sparse or null data. */
export function buildTodayModel(
  air: AirResponse,
  profile: TodayProfile,
  language: Language,
): TodayModel {
  const naqi = computeNaqi(air);
  const nowPoint = air.nowIndex >= 0 && air.nowIndex < air.hours.length
    ? air.hours[air.nowIndex]
    : undefined;
  const todayDate = (nowPoint?.time ?? air.observedAt).slice(0, 10);
  const { start, end } = profile.outdoorHours;

  const bestWindows = findWindows(air.hours, air.nowIndex, {
    durationMinutes: 60,
    startHour: start,
    endHour: end,
    maxResults: 3,
  }).map((pick) => mapWindow(pick, todayDate));

  const worst = worstHours(air.hours, air.nowIndex, 3, start, end)
    .map((pick) => mapWorst(pick, todayDate));

  return {
    naqi,
    bandLabel: naqi ? BAND_LABELS[language][naqi.band.key] : null,
    partial: naqi?.partial ?? false,
    tier: naqi ? personalTier(naqi.band.level, profile) : null,
    usAqi: air.usAqi,
    next24Hours: mapNext24Hours(air, language),
    bestWindows,
    worstHours: worst,
    dose: buildDose(nowPoint?.pm25, bestWindows[0], profile),
    observedTimeLabel: sliceTime(air.observedAt),
  };
}

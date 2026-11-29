import { z } from 'zod';
import type { AirResponse, Place } from '../../shared/schemas.js';
import { AirResponseSchema } from '../../shared/schemas.js';
import { readJson, writeJson } from './storage.js';

const STORAGE_KEY = 'saans:last-air';

const CachedAirSchema = z.object({
  placeKey: z.string(),
  savedAt: z.number(),
  data: AirResponseSchema,
});

export interface CachedAir {
  savedAt: number;
  data: AirResponse;
}

function placeKey(p: Place): string {
  return `${String(p.lat)},${String(p.lon)}`;
}

/** Last saved reading, only if it was saved for this exact place. */
export function readCachedAir(place: Place): CachedAir | undefined {
  const cached = readJson(STORAGE_KEY, CachedAirSchema);
  if (!cached || cached.placeKey !== placeKey(place)) return undefined;
  return { savedAt: cached.savedAt, data: cached.data };
}

export function writeCachedAir(place: Place, savedAt: number, data: AirResponse): void {
  writeJson(STORAGE_KEY, { placeKey: placeKey(place), savedAt, data });
}

/** Hours since the observation: the server-reported age plus time spent in our cache. */
export function computeAge(data: AirResponse, savedAt: number): number {
  const elapsed = (Date.now() - savedAt) / (1000 * 60 * 60);
  return data.dataAgeHours + Math.max(0, elapsed);
}

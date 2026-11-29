import { useCallback } from 'react';
import type { AirResponse, Place } from '../../shared/schemas.js';
import type { ApiErrorKind } from './apiClient.js';
import { computeAge } from './airCache.js';
import type { AirStatus } from './airState.js';
import { useAirLoader } from './useAirLoader.js';
import { useOnlineRefetch, useVisibilityRefetch } from './useAirTriggers.js';

export type { AirStatus };

const STALE_HOURS = 3;

export interface UseAirResult {
  status: AirStatus;
  data: AirResponse | undefined;
  error: ApiErrorKind | undefined;
  ageHours: number | undefined;
  isStale: boolean;
  isOffline: boolean;
  refresh: () => void;
}

export function useAir(place: Place | undefined): UseAirResult {
  const { state, fetchData } = useAirLoader(place);
  const isOffline = useOnlineRefetch(place, fetchData);
  useVisibilityRefetch(place, fetchData);

  const { status, data, error, savedAt } = state;
  const ageHours =
    data && savedAt !== undefined ? computeAge(data, savedAt) : undefined;
  const isStale = ageHours !== undefined ? ageHours > STALE_HOURS || isOffline : false;

  const refresh = useCallback(() => {
    if (place) fetchData(place);
  }, [place, fetchData]);

  return { status, data, error, ageHours, isStale, isOffline, refresh };
}

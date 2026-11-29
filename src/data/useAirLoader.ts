import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Dispatch } from 'react';
import type { Place } from '../../shared/schemas.js';
import { getAir } from './api.js';
import { ApiError } from './apiClient.js';
import { readCachedAir, writeCachedAir } from './airCache.js';
import type { AirAction, AirState } from './airState.js';
import { INITIAL_AIR_STATE, airReducer } from './airState.js';

export type FetchAir = (place: Place) => void;

function isAbortError(err: unknown): boolean {
  return (err instanceof DOMException || err instanceof Error) && err.name === 'AbortError';
}

function requestAir(
  place: Place,
  signal: AbortSignal,
  isCurrent: () => boolean,
  dispatch: Dispatch<AirAction>,
): void {
  dispatch({ type: 'start' });
  getAir(place, signal)
    .then((data) => {
      if (!isCurrent()) return;
      const savedAt = Date.now();
      dispatch({ type: 'success', data, savedAt });
      writeCachedAir(place, savedAt, data);
    })
    .catch((err: unknown) => {
      if (!isCurrent() || isAbortError(err)) return;
      dispatch({ type: 'failure', error: err instanceof ApiError ? err.kind : 'network' });
    });
}

/** Owns the air request lifecycle: cache first, then fetch, abort stale requests. */
export function useAirLoader(place: Place | undefined): { state: AirState; fetchData: FetchAir } {
  const [state, dispatch] = useReducer(airReducer, INITIAL_AIR_STATE);
  const abortRef = useRef<AbortController | null>(null);
  const fetchCountRef = useRef(0);

  const fetchData = useCallback<FetchAir>((p) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const fetchId = ++fetchCountRef.current;
    requestAir(p, controller.signal, () => fetchCountRef.current === fetchId, dispatch);
  }, []);

  useEffect(() => {
    if (!place) {
      dispatch({ type: 'reset' });
      return;
    }
    const cached = readCachedAir(place);
    if (cached) dispatch({ type: 'cached', ...cached });
    fetchData(place);
    return () => {
      abortRef.current?.abort();
    };
  }, [place, fetchData]);

  return { state, fetchData };
}

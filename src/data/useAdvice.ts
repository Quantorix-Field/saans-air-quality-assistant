import { useState, useEffect, useCallback, useRef } from 'react';
import { z } from 'zod';
import type { Language } from '../../shared/domain/types.js';
import type { AdviceResponse, Place } from '../../shared/schemas.js';
import { AdviceResponseSchema, ProfileInputSchema } from '../../shared/schemas.js';
import { getAdvice, roundCoord } from './api.js';
import type { ApiErrorKind } from './apiClient.js';
import { ApiError } from './apiClient.js';
import { readJson, writeJson } from './storage.js';

type ProfileInput = z.infer<typeof ProfileInputSchema>;

const STORAGE_KEY = 'saans:last-advice';
const TTL_MS = 10 * 60 * 1000;

const CachedAdviceSchema = z.object({
  key: z.string(),
  savedAt: z.number(),
  data: AdviceResponseSchema,
});

interface CacheEntry {
  data: AdviceResponse;
  expiresAt: number;
}

interface InFlightEntry {
  promise: Promise<AdviceResponse>;
  controller: AbortController;
  subscribers: number;
}

const adviceCache = new Map<string, CacheEntry>();
const adviceInFlight = new Map<string, InFlightEntry>();

export type AdviceStatus = 'idle' | 'loading' | 'success' | 'error';

export interface UseAdviceResult {
  status: AdviceStatus;
  data: AdviceResponse | undefined;
  error: ApiErrorKind | undefined;
  savedAt: number | undefined;
  retry: () => void;
}

interface AdviceState {
  status: AdviceStatus;
  data: AdviceResponse | undefined;
  error: ApiErrorKind | undefined;
  savedAt: number | undefined;
}

const IDLE_STATE: AdviceState = { status: 'idle', data: undefined, error: undefined, savedAt: undefined };

/** Clear in-memory advice cache and abort any pending advice requests (for tests). */
export function clearAdviceCache(): void {
  adviceCache.clear();
  for (const entry of adviceInFlight.values()) {
    entry.controller.abort();
  }
  adviceInFlight.clear();
}

export function buildAdviceKey(place: Place, profile: ProfileInput, language: Language): string {
  const lat = roundCoord(place.lat);
  const lon = roundCoord(place.lon);
  return `${String(lat)},${String(lon)}:${language}:${JSON.stringify(profile)}`;
}

function getOrStartInFlight(
  key: string,
  place: Place,
  profile: ProfileInput,
  language: Language,
): InFlightEntry {
  const existing = adviceInFlight.get(key);
  if (existing) return existing;

  const controller = new AbortController();
  const promise = getAdvice({ place, profile, language }, controller.signal)
    .then((data) => {
      const now = Date.now();
      adviceCache.set(key, { data, expiresAt: now + TTL_MS });
      writeJson(STORAGE_KEY, { key, savedAt: now, data });
      adviceInFlight.delete(key);
      return data;
    })
    .catch((err: unknown) => {
      if (adviceInFlight.get(key)?.controller === controller) adviceInFlight.delete(key);
      throw err;
    });

  const entry: InFlightEntry = { promise, controller, subscribers: 0 };
  adviceInFlight.set(key, entry);
  return entry;
}

function subscribeAdvice(
  key: string,
  place: Place,
  profile: ProfileInput,
  language: Language,
  signal: AbortSignal,
): Promise<AdviceResponse> {
  const entry = getOrStartInFlight(key, place, profile, language);
  entry.subscribers += 1;

  const onAbort = () => {
    entry.subscribers -= 1;
    if (entry.subscribers <= 0 && adviceInFlight.get(key) === entry) {
      entry.controller.abort();
      adviceInFlight.delete(key);
    }
  };
  signal.addEventListener('abort', onAbort, { once: true });

  return entry.promise.finally(() => {
    signal.removeEventListener('abort', onAbort);
  });
}

function readFallbackAdvice(key: string): { data: AdviceResponse; savedAt: number } | undefined {
  const saved = readJson(STORAGE_KEY, CachedAdviceSchema);
  return saved && saved.key === key ? { data: saved.data, savedAt: saved.savedAt } : undefined;
}

function loadAdviceForKey(
  key: string,
  place: Place,
  profile: ProfileInput,
  language: Language,
  setState: (next: AdviceState) => void,
): () => void {
  const cached = adviceCache.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    setState({ status: 'success', data: cached.data, error: undefined, savedAt: undefined });
    return () => {};
  }

  const controller = new AbortController();
  setState({ status: 'loading', data: undefined, error: undefined, savedAt: undefined });

  subscribeAdvice(key, place, profile, language, controller.signal)
    .then((res) => {
      if (!controller.signal.aborted) {
        setState({ status: 'success', data: res, error: undefined, savedAt: undefined });
      }
    })
    .catch((err: unknown) => {
      if (controller.signal.aborted) return;
      const error: ApiErrorKind = err instanceof ApiError ? err.kind : 'network';
      const fallback = readFallbackAdvice(key);
      setState({ status: 'error', data: fallback?.data, error, savedAt: fallback?.savedAt });
    });

  return () => {
    controller.abort();
  };
}

export function useAdvice(
  place: Place | undefined,
  profile: ProfileInput | undefined,
  language: Language,
): UseAdviceResult {
  const [state, setState] = useState<AdviceState>(IDLE_STATE);
  const [retryTick, setRetryTick] = useState(0);
  const inputsRef = useRef({ place, profile, language });
  inputsRef.current = { place, profile, language };
  const key = place && profile ? buildAdviceKey(place, profile, language) : undefined;

  useEffect(() => {
    const { place: p, profile: prof, language: lang } = inputsRef.current;
    if (!key || !p || !prof) {
      setState(IDLE_STATE);
      return;
    }
    return loadAdviceForKey(key, p, prof, lang, setState);
  }, [key, retryTick]);

  const retry = useCallback(() => {
    if (key) adviceCache.delete(key);
    setRetryTick((n) => n + 1);
  }, [key]);

  return { ...state, retry };
}

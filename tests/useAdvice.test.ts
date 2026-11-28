import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { AdviceResponse, Place } from '../shared/schemas.js';
import { ApiError } from '../src/data/apiClient.js';
import * as api from '../src/data/api.js';
import { clearAdviceCache, buildAdviceKey, useAdvice } from '../src/data/useAdvice.js';

const DELHI: Place = {
  name: 'Delhi',
  region: 'Delhi',
  country: 'India',
  lat: 28.614,
  lon: 77.209,
};

const PROFILE = {
  ageGroup: 'adult' as const,
  conditions: [] as ('asthmaCopd' | 'heart' | 'pregnancy')[],
  commuteMode: 'metro' as const,
  hasPurifier: false,
  hasN95: false,
  outdoorHours: { start: 5, end: 21 },
};

const ADVICE_EN: AdviceResponse = {
  source: 'ai',
  language: 'en',
  summary: 'Air quality is poor right now.',
  tips: ['Limit outdoor exercise today.'],
  actions: [
    { id: 'n95-get', category: 'health', title: 'Keep an N95 mask', why: 'Cloth masks do not filter PM2.5.' },
  ],
  aqi: { index: 220, band: 'poor', label: 'Poor', dominant: 'pm25', partial: false },
};

const ADVICE_HI: AdviceResponse = {
  ...ADVICE_EN,
  language: 'hi',
  summary: 'अभी हवा खराब है।',
};

describe('useAdvice', () => {
  beforeEach(() => {
    localStorage.clear();
    clearAdviceCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    clearAdviceCache();
    vi.useRealTimers();
  });

  it('stays idle when place or profile is missing', () => {
    const spy = vi.spyOn(api, 'getAdvice');
    const { result: r1 } = renderHook(() => useAdvice(undefined, PROFILE, 'en'));
    const { result: r2 } = renderHook(() => useAdvice(DELHI, undefined, 'en'));
    expect(r1.current.status).toBe('idle');
    expect(r2.current.status).toBe('idle');
    expect(spy).not.toHaveBeenCalled();
  });

  it('fetches advice, caches in memory for 10 min, and expires after 10 min', async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(api, 'getAdvice').mockResolvedValue(ADVICE_EN);

    const first = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    await vi.waitFor(() => {
      expect(first.result.current.status).toBe('success');
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(first.result.current.data).toEqual(ADVICE_EN);
    first.unmount();

    // Cache hit within 10 min (even with slightly different unrounded coords that round identically)
    const sameRounded = { ...DELHI, lat: 28.611, lon: 77.211 };
    const second = renderHook(() => useAdvice(sameRounded, PROFILE, 'en'));
    expect(second.result.current.status).toBe('success');
    expect(second.result.current.data).toEqual(ADVICE_EN);
    expect(spy).toHaveBeenCalledTimes(1);
    second.unmount();

    // Advance past 10-minute TTL
    vi.advanceTimersByTime(10 * 60 * 1000 + 1);
    const third = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    await vi.waitFor(() => {
      expect(third.result.current.status).toBe('success');
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('dedupes concurrent in-flight requests for the same key', async () => {
    let resolveFn!: (v: AdviceResponse) => void;
    const spy = vi.spyOn(api, 'getAdvice').mockImplementation(
      () => new Promise<AdviceResponse>((res) => { resolveFn = res; }),
    );

    const h1 = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    const h2 = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    expect(spy).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveFn(ADVICE_EN);
    });
    await waitFor(() => {
      expect(h1.result.current.status).toBe('success');
      expect(h2.result.current.status).toBe('success');
    });
  });

  it('aborts in-flight request on unmount and on input change', async () => {
    const signals: AbortSignal[] = [];
    vi.spyOn(api, 'getAdvice').mockImplementation((_params, signal) => {
      if (signal) signals.push(signal);
      return new Promise(() => { /* never settles */ });
    });

    const { rerender, unmount } = renderHook(
      ({ lang }: { lang: 'en' | 'hi' }) => useAdvice(DELHI, PROFILE, lang),
      { initialProps: { lang: 'en' as 'en' | 'hi' } },
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.aborted).toBe(false);

    rerender({ lang: 'hi' });
    expect(signals[0]?.aborted).toBe(true);
    expect(signals).toHaveLength(2);
    expect(signals[1]?.aborted).toBe(false);

    unmount();
    expect(signals[1]?.aborted).toBe(true);
  });

  it('refetches when language changes', async () => {
    const spy = vi.spyOn(api, 'getAdvice')
      .mockResolvedValueOnce(ADVICE_EN)
      .mockResolvedValueOnce(ADVICE_HI);

    const { result, rerender } = renderHook(
      ({ lang }: { lang: 'en' | 'hi' }) => useAdvice(DELHI, PROFILE, lang),
      { initialProps: { lang: 'en' as 'en' | 'hi' } },
    );
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(result.current.data?.language).toBe('en');

    rerender({ lang: 'hi' });
    await waitFor(() => {
      expect(result.current.data?.language).toBe('hi');
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('falls back to saved advice on error when key matches, and retries cleanly', async () => {
    const key = buildAdviceKey(DELHI, PROFILE, 'en');
    localStorage.setItem('saans:last-advice', JSON.stringify({
      key,
      savedAt: 1_700_000_000_000,
      data: ADVICE_EN,
    }));

    const spy = vi.spyOn(api, 'getAdvice')
      .mockRejectedValueOnce(new ApiError('server', 'Server 500'))
      .mockResolvedValueOnce({ ...ADVICE_EN, summary: 'Fresh advice' });

    const { result } = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.error).toBe('server');
    expect(result.current.data).toEqual(ADVICE_EN);
    expect(result.current.savedAt).toBe(1_700_000_000_000);

    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(spy).toHaveBeenCalledTimes(2);
    expect(result.current.data?.summary).toBe('Fresh advice');
    expect(result.current.savedAt).toBeUndefined();
  });

  it('ignores corrupt or mismatched localStorage advice on error', async () => {
    localStorage.setItem('saans:last-advice', '{not valid json');
    vi.spyOn(api, 'getAdvice').mockRejectedValue(new Error('offline'));

    const { result } = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.data).toBeUndefined();
    expect(localStorage.getItem('saans:last-advice')).toBeNull();

    // Mismatched key (wrong language) is also ignored
    clearAdviceCache();
    localStorage.setItem('saans:last-advice', JSON.stringify({
      key: buildAdviceKey(DELHI, PROFILE, 'hi'),
      savedAt: 1_700_000_000_000,
      data: ADVICE_HI,
    }));
    const second = renderHook(() => useAdvice(DELHI, PROFILE, 'en'));
    await waitFor(() => {
      expect(second.result.current.status).toBe('error');
    });
    expect(second.result.current.data).toBeUndefined();
  });
});

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAnimatedNumber } from '../src/ui/useAnimatedNumber.js';

function mockReducedMedia(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? matches : false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

describe('useAnimatedNumber', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.documentElement.removeAttribute('data-motion');
    mockReducedMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.removeAttribute('data-motion');
    mockReducedMedia(false);
  });

  it('counts up to target within 700 ms using requestAnimationFrame', () => {
    const { result } = renderHook(({ n }) => useAnimatedNumber(n), {
      initialProps: { n: 240 },
    });

    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThanOrEqual(240);

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(result.current).toBe(240);
  });

  it('caps animation duration at 700 ms even if larger durationMs is passed', () => {
    const { result } = renderHook(() => useAnimatedNumber(100, 2000));
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(750);
    });
    expect(result.current).toBe(100);
  });

  it('returns final value immediately when prefers-reduced-motion is reduce', () => {
    mockReducedMedia(true);
    const { result } = renderHook(() => useAnimatedNumber(310));
    expect(result.current).toBe(310);
  });

  it('returns final value immediately when html[data-motion="off"]', () => {
    document.documentElement.setAttribute('data-motion', 'off');
    const { result } = renderHook(() => useAnimatedNumber(185));
    expect(result.current).toBe(185);
  });

  it('snaps immediately to target when data-motion="off" is set dynamically', async () => {
    const { result } = renderHook(() => useAnimatedNumber(300));
    expect(result.current).toBe(0);

    await act(async () => {
      document.documentElement.setAttribute('data-motion', 'off');
      await Promise.resolve();
    });
    expect(result.current).toBe(300);
  });
});

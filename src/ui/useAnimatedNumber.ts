import { useState, useEffect, useRef } from 'react';

const MAX_DURATION_MS = 700;

function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  const mediaReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const attrOff = document.documentElement.getAttribute('data-motion') === 'off';
  return mediaReduced || attrOff;
}

function subscribeMotionChange(onChange: () => void): () => void {
  const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  mql?.addEventListener?.('change', onChange);

  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });

  return () => {
    mql?.removeEventListener?.('change', onChange);
    observer.disconnect();
  };
}

function startCountAnimation(
  from: number,
  target: number,
  durationMs: number,
  onStep: (value: number) => void,
): () => void {
  const start = performance.now();
  const duration = Math.min(MAX_DURATION_MS, Math.max(1, durationMs));
  const diff = target - from;
  let rafId = 0;

  const tick = (now: number) => {
    const progress = Math.min(1, Math.max(0, now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const next = progress >= 1 ? target : Math.round(from + diff * eased);
    onStep(next);
    if (progress < 1) rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(rafId);
  };
}

/**
 * Counts up to `target` in at most 700 ms via requestAnimationFrame.
 * Returns `target` immediately when reduced motion is preferred or `data-motion="off"`.
 */
export function useAnimatedNumber(target: number, durationMs = MAX_DURATION_MS): number {
  const [reduced, setReduced] = useState<boolean>(isMotionReduced);
  const [display, setDisplay] = useState<number>(() => (isMotionReduced() ? target : 0));
  const currentRef = useRef<number>(display);

  useEffect(() => subscribeMotionChange(() => setReduced(isMotionReduced())), []);

  useEffect(() => {
    if (reduced || currentRef.current === target) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }
    return startCountAnimation(currentRef.current, target, durationMs, (next) => {
      currentRef.current = next;
      setDisplay(next);
    });
  }, [target, durationMs, reduced]);

  return reduced ? target : display;
}

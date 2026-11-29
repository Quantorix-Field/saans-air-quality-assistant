import { useEffect, useRef, useState } from 'react';
import type { Place } from '../../shared/schemas.js';
import type { FetchAir } from './useAirLoader.js';

const VISIBILITY_REFETCH_MS = 10 * 60 * 1000;

function initialOffline(): boolean {
  return typeof navigator !== 'undefined' ? !navigator.onLine : false;
}

/** Tracks connectivity and refetches when the connection comes back. */
export function useOnlineRefetch(place: Place | undefined, fetchData: FetchAir): boolean {
  const [isOffline, setIsOffline] = useState(initialOffline);

  useEffect(() => {
    const onOnline = () => {
      setIsOffline(false);
      if (place) fetchData(place);
    };
    const onOffline = () => {
      setIsOffline(true);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [place, fetchData]);

  return isOffline;
}

/** Refetches when the tab becomes visible after being hidden for over 10 minutes. */
export function useVisibilityRefetch(place: Place | undefined, fetchData: FetchAir): void {
  const lastHiddenRef = useRef(0);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        lastHiddenRef.current = Date.now();
        return;
      }
      const elapsed = Date.now() - lastHiddenRef.current;
      if (elapsed > VISIBILITY_REFETCH_MS && place) fetchData(place);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [place, fetchData]);
}

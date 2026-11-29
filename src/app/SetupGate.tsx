import type { ReactNode } from 'react';
import type { Place, ProfileInput } from '../../shared/schemas.js';
import { Onboarding } from '../features/onboarding/Onboarding.js';
import { useAppState } from './AppState.js';

interface SetupGateProps {
  /** Rendered only once a place and a profile are saved. */
  children: (place: Place, profile: ProfileInput) => ReactNode;
}

/** Shows onboarding until the person has saved a place and a profile, then the page itself. */
export function SetupGate({ children }: SetupGateProps) {
  const { place, profile, setPlace, setProfile } = useAppState();

  if (place && profile) return <>{children(place, profile)}</>;

  const handleComplete = (nextPlace: Place, nextProfile: ProfileInput): void => {
    setPlace(nextPlace);
    setProfile(nextProfile);
  };
  return <Onboarding onComplete={handleComplete} initialPlace={place} initialProfile={profile} />;
}

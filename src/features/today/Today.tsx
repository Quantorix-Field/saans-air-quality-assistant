import { useEffect } from 'react';
import type { BandKey } from '../../../shared/domain/bands.js';
import type { Place, ProfileInput } from '../../../shared/schemas.js';
import { SetupGate } from '../../app/SetupGate.js';
import { useAdvice } from '../../data/useAdvice.js';
import { useAir } from '../../data/useAir.js';
import { useI18n } from '../../i18n/index.js';
import { AdviceCard } from './AdviceCard.js';
import { AqiRing } from './AqiRing.js';
import { DoseCard } from './DoseCard.js';
import { HourStrip } from './HourStrip.js';
import { NoAirErrorState, NotEnoughDataState, StatusBanner } from './StatusBanner.js';
import { buildTodayModel, type TodayModel, type TodayProfile } from './todayModel.js';
import { TodaySkeleton } from './TodaySkeleton.js';

function useBandAttribute(bandKey: BandKey | undefined): void {
  useEffect(() => {
    const root = document.documentElement;
    if (bandKey) root.setAttribute('data-band', bandKey);
    else root.removeAttribute('data-band');
    return () => {
      root.removeAttribute('data-band');
    };
  }, [bandKey]);
}

function TodayHeader({ placeName, observedTime }: { placeName: string; observedTime: string | undefined }) {
  const { t } = useI18n();
  return (
    <header className="card today-header">
      <h1 id="today-heading">{t('today.title', { place: placeName })}</h1>
      <div className="today-meta">
        <p className="today-model-note">{t('today.modelNote')}</p>
        {observedTime && <p className="today-updated">{t('today.updatedAt', { time: observedTime })}</p>}
      </div>
    </header>
  );
}

function TodayDashboard({
  model,
  profile,
  advice,
}: {
  model: TodayModel;
  profile: TodayProfile;
  advice: ReturnType<typeof useAdvice>;
}) {
  if (!model.naqi) return <NotEnoughDataState />;

  return (
    <div className="today-grid">
      <div className="today-top">
        <AqiRing
          naqi={model.naqi}
          bandLabel={model.bandLabel ?? model.naqi.band.label}
          tier={model.tier ?? model.naqi.band.level}
          usAqi={model.usAqi}
        />
        {model.dose && <DoseCard dose={model.dose} hasN95={profile.hasN95} />}
      </div>
      <HourStrip points={model.next24Hours} bestWindows={model.bestWindows} worstHours={model.worstHours} />
      <AdviceCard status={advice.status} data={advice.data} error={advice.error} onRetry={advice.retry} />
    </div>
  );
}

function TodayView({ place, profile }: { place: Place; profile: ProfileInput }) {
  const { language } = useI18n();
  const air = useAir(place);
  const advice = useAdvice(place, profile, language);
  const model = air.data ? buildTodayModel(air.data, profile, language) : undefined;
  useBandAttribute(model?.naqi?.band.key);

  return (
    <section className="section today-section" aria-labelledby="today-heading">
      <div className="container today-stack">
        <TodayHeader placeName={place.name} observedTime={model?.observedTimeLabel} />
        {air.status === 'loading' && !air.data && <TodaySkeleton placeName={place.name} />}
        {air.status === 'error' && !air.data && <NoAirErrorState error={air.error} onRetry={air.refresh} />}
        {model && (
          <>
            <StatusBanner
              status={air.status}
              error={air.error}
              ageHours={air.ageHours}
              isStale={air.isStale}
              isOffline={air.isOffline}
              onRetry={air.refresh}
            />
            <TodayDashboard model={model} profile={profile} advice={advice} />
          </>
        )}
      </div>
    </section>
  );
}

/** The Today dashboard, or onboarding until a place and a profile are saved. */
export function Today() {
  return <SetupGate>{(place, profile) => <TodayView place={place} profile={profile} />}</SetupGate>;
}

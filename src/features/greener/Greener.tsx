import { useState } from 'react';
import type { Place, ProfileInput } from '../../../shared/schemas.js';
import { SetupGate } from '../../app/SetupGate.js';
import { useAir } from '../../data/useAir.js';
import { useI18n } from '../../i18n/index.js';
import { NoAirErrorState, StatusBanner } from '../today/StatusBanner.js';
import { GreenerForm } from './GreenerForm.js';
import { buildGreenerModel, defaultGreenerChoice, type GreenerChoice } from './greenerModel.js';
import { GreenerResults } from './GreenerResults.js';

function GreenerView({ place, profile }: { place: Place; profile: ProfileInput }) {
  const { t } = useI18n();
  const air = useAir(place);
  const [choice, setChoice] = useState<GreenerChoice>(() => defaultGreenerChoice(profile.commuteMode));
  const model = buildGreenerModel(air.data, profile, choice);

  return (
    <section className="section plan-section" aria-labelledby="greener-heading">
      <div className="container plan-stack">
        <header className="card plan-header">
          <h1 id="greener-heading">{t('greener.title', { place: place.name })}</h1>
          <p>{t('greener.lead')}</p>
        </header>
        <GreenerForm choice={choice} onChange={setChoice} />
        {air.status === 'loading' && !air.data && (
          <p className="card muted-note" role="status">
            {t('today.loadingAnnouncement', { place: place.name })}
          </p>
        )}
        {air.status === 'error' && !air.data && <NoAirErrorState error={air.error} onRetry={air.refresh} />}
        {air.data && (
          <StatusBanner
            status={air.status}
            error={air.error}
            ageHours={air.ageHours}
            isStale={air.isStale}
            isOffline={air.isOffline}
            onRetry={air.refresh}
          />
        )}
        <GreenerResults model={model} />
      </div>
    </section>
  );
}

/** Compare a regular commute with a cleaner one: climate impact and the air you breathe. */
export function Greener() {
  return <SetupGate>{(place, profile) => <GreenerView place={place} profile={profile} />}</SetupGate>;
}

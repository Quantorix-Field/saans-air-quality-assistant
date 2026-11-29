import { useState } from 'react';
import type { Place, ProfileInput } from '../../../shared/schemas.js';
import { SetupGate } from '../../app/SetupGate.js';
import { useAir } from '../../data/useAir.js';
import { useI18n } from '../../i18n/index.js';
import { NoAirErrorState, StatusBanner } from '../today/StatusBanner.js';
import { PlanChoices } from './PlanChoices.js';
import { buildPlanModel, DEFAULT_PLAN_CHOICE, type PlanChoice } from './planModel.js';
import { PlanResults } from './PlanResults.js';

function PlanView({ place, profile }: { place: Place; profile: ProfileInput }) {
  const { t } = useI18n();
  const air = useAir(place);
  const [choice, setChoice] = useState<PlanChoice>(DEFAULT_PLAN_CHOICE);
  const model = air.data ? buildPlanModel(air.data, profile, choice) : undefined;

  return (
    <section className="section plan-section" aria-labelledby="plan-heading">
      <div className="container plan-stack">
        <header className="card plan-header">
          <h1 id="plan-heading">{t('plan.title', { place: place.name })}</h1>
          <p>{t('plan.lead')}</p>
          <p className="muted-note">{t('today.modelNote')}</p>
        </header>
        <PlanChoices choice={choice} onChange={setChoice} />
        {air.status === 'loading' && !air.data && (
          <p className="card muted-note" role="status">
            {t('today.loadingAnnouncement', { place: place.name })}
          </p>
        )}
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
            <PlanResults model={model} choice={choice} hasN95={profile.hasN95} />
          </>
        )}
      </div>
    </section>
  );
}

/** Plan an outing: pick the cleanest window and see what the choice does to your dose. */
export function Plan() {
  return <SetupGate>{(place, profile) => <PlanView place={place} profile={profile} />}</SetupGate>;
}

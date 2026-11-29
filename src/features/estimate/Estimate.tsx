import { useI18n } from '../../i18n/index.js';

/** The assumption ids shown on the page. A test checks they match ASSUMPTION_LIST in shared/domain. */
export const ESTIMATE_IDS = ['who', 'breathing', 'mask', 'fuel', 'transit', 'speed', 'index'] as const;
type EstimateId = (typeof ESTIMATE_IDS)[number];

function AssumptionCard({ id }: { id: EstimateId }) {
  const { t } = useI18n();
  return (
    <div className="card plan-card">
      <h3>{t(`estimate.${id}.label`)}</h3>
      <p>{t(`estimate.${id}.value`)}</p>
      <p className="muted-note">{t(`estimate.${id}.note`)}</p>
    </div>
  );
}

/** Every constant behind an estimate, in plain language and in both languages. */
export function Estimate() {
  const { t } = useI18n();
  return (
    <section className="section plan-section" aria-labelledby="estimate-heading">
      <div className="container plan-stack">
        <header className="card plan-header">
          <h1 id="estimate-heading">{t('estimate.title')}</h1>
          <p>{t('estimate.lead')}</p>
        </header>
        <section className="plan-stack" aria-labelledby="estimate-list-heading">
          <h2 id="estimate-list-heading">{t('estimate.assumptionsHeading')}</h2>
          {ESTIMATE_IDS.map((id) => (
            <AssumptionCard key={id} id={id} />
          ))}
        </section>
        <section className="card plan-card" aria-labelledby="estimate-ai-heading">
          <h2 id="estimate-ai-heading">{t('estimate.aiHeading')}</h2>
          <p>{t('estimate.ai')}</p>
        </section>
        <section className="card plan-card" aria-labelledby="estimate-limits-heading">
          <h2 id="estimate-limits-heading">{t('estimate.limitsHeading')}</h2>
          <p>{t('estimate.limits')}</p>
          <p className="muted-note">{t('today.medicalNote')}</p>
          <p className="muted-note">{t('today.modelNote')}</p>
        </section>
      </div>
    </section>
  );
}

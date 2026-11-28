import type { AdviceResponse } from '../../../shared/schemas.js';
import type { ApiErrorKind } from '../../data/apiClient.js';
import type { AdviceStatus } from '../../data/useAdvice.js';
import type { MessageKey } from '../../i18n/index.js';
import { useI18n } from '../../i18n/index.js';

type ActionCategory = AdviceResponse['actions'][number]['category'];

const CATEGORY_KEYS: Record<ActionCategory, MessageKey> = {
  outdoor: 'today.category.outdoor',
  indoor: 'today.category.indoor',
  commute: 'today.category.commute',
  health: 'today.category.health',
  community: 'today.category.community',
  info: 'today.category.info',
};

const ERROR_KEYS: Record<ApiErrorKind, MessageKey> = {
  network: 'error.network',
  rate_limited: 'error.rateLimited',
  server: 'error.server',
  invalid: 'error.invalid',
};

interface AdviceCardProps {
  status: AdviceStatus;
  data: AdviceResponse | undefined;
  error: ApiErrorKind | undefined;
  onRetry: () => void;
}

function AdviceSkeleton() {
  const { t } = useI18n();
  return (
    <div className="advice-skeleton" aria-busy="true">
      <p className="visually-hidden" aria-live="polite">{t('today.adviceLoading')}</p>
      <div className="skeleton-line skeleton-wide" />
      <div className="skeleton-line skeleton-mid" />
      <div className="skeleton-line skeleton-short" />
    </div>
  );
}

function AdviceActions({ actions }: { actions: AdviceResponse['actions'] }) {
  const { t } = useI18n();
  if (actions.length === 0) return null;
  return (
    <div className="advice-block">
      <h3>{t('today.actionsHeading')}</h3>
      <ul className="advice-actions">
        {actions.map((action) => (
          <li key={action.id} className="advice-action-item">
            <span className="chip advice-category-chip">{t(CATEGORY_KEYS[action.category])}</span>
            <strong>{action.title}</strong>
            <p className="muted-note">{action.why}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AdviceBody({ data, isFallback, onRetry }: {
  data: AdviceResponse;
  isFallback: boolean;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const sourceKey = data.source === 'ai' ? 'today.adviceSource.ai' : 'today.adviceSource.rules';

  return (
    <>
      {isFallback && (
        <div className="advice-saved-banner" role="status">
          <span>{t('today.adviceSavedEarlier')}</span>
          <button type="button" className="btn btn-secondary" onClick={onRetry}>{t('status.retry')}</button>
        </div>
      )}
      <p className="chip advice-source-chip">{t(sourceKey)}</p>
      <p className="advice-summary">{data.summary}</p>
      {data.tips.length > 0 && (
        <div className="advice-block">
          <h3>{t('today.tipsHeading')}</h3>
          <ul className="advice-tips">
            {data.tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      )}
      <AdviceActions actions={data.actions} />
    </>
  );
}

export function AdviceCard({ status, data, error, onRetry }: AdviceCardProps) {
  const { t } = useI18n();
  const showSkeleton = status === 'loading' || (status === 'idle' && !data);
  const errorKey = error ? ERROR_KEYS[error] : 'today.adviceError';

  return (
    <section className="card advice-card" aria-labelledby="advice-heading">
      <h2 id="advice-heading">{t('today.adviceHeading')}</h2>

      {showSkeleton && <AdviceSkeleton />}

      {!showSkeleton && status === 'error' && !data && (
        <div className="advice-error" role="alert">
          <p>{t(errorKey)}</p>
          <button type="button" className="btn btn-secondary" onClick={onRetry}>{t('status.retry')}</button>
        </div>
      )}

      {!showSkeleton && data && (
        <AdviceBody data={data} isFallback={status === 'error'} onRetry={onRetry} />
      )}

      <p className="advice-medical-note">{t('today.medicalNote')}</p>
    </section>
  );
}

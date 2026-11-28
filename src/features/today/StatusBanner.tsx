import type { AirStatus } from '../../data/useAir.js';
import type { ApiErrorKind } from '../../data/apiClient.js';
import type { MessageKey } from '../../i18n/index.js';
import { useI18n } from '../../i18n/index.js';

const AIR_ERROR_KEYS: Record<ApiErrorKind, MessageKey> = {
  network: 'error.network',
  rate_limited: 'error.rateLimited',
  server: 'error.server',
  invalid: 'error.invalid',
};

interface StatusBannerProps {
  status: AirStatus;
  error: ApiErrorKind | undefined;
  ageHours: number | undefined;
  isStale: boolean;
  isOffline: boolean;
  onRetry: () => void;
}

function collectBannerMessages(
  { status, error, ageHours, isStale, isOffline }: Omit<StatusBannerProps, 'onRetry'>,
  t: (key: MessageKey, params?: Record<string, string>) => string,
): string[] {
  const hours = String(Math.max(0, Math.round(ageHours ?? 0)));
  const messages: string[] = [];

  if (isOffline) messages.push(t('today.banner.offline', { hours }));
  if (status === 'error') {
    if (error === 'rate_limited') messages.push(t('today.banner.rateLimited'));
    else if (!isOffline) messages.push(t('today.banner.refreshFailed'));
  }
  if (isStale && !isOffline) messages.push(t('today.banner.stale', { hours }));
  return messages;
}

export function StatusBanner({ onRetry, ...rest }: StatusBannerProps) {
  const { t } = useI18n();
  const messages = collectBannerMessages(rest, t);
  if (messages.length === 0) return null;

  return (
    <div className="card status-banner" role="status">
      <div className="status-banner-messages">
        {messages.map((msg, idx) => <p key={idx}>{msg}</p>)}
      </div>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        {t('status.retry')}
      </button>
    </div>
  );
}

export function NoAirErrorState({
  error,
  onRetry,
}: {
  error: ApiErrorKind | undefined;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const key = error ? AIR_ERROR_KEYS[error] : 'error.network';

  return (
    <section className="card error-state" role="alert">
      <h2>{t('today.noDataTitle')}</h2>
      <p>{t(key)}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        {t('status.retry')}
      </button>
    </section>
  );
}

export function NotEnoughDataState() {
  const { t } = useI18n();
  return (
    <section className="card empty-state-card">
      <h2>{t('today.notEnoughDataTitle')}</h2>
      <p>{t('today.notEnoughDataBody')}</p>
    </section>
  );
}

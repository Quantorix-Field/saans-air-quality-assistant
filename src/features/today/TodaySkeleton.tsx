import { useI18n } from '../../i18n/index.js';

export function TodaySkeleton({ placeName }: { placeName: string }) {
  const { t } = useI18n();

  return (
    <div className="today-skeleton" aria-busy="true">
      <p className="visually-hidden" aria-live="polite">
        {t('today.loadingAnnouncement', { place: placeName })}
      </p>

      <div className="card skeleton-card skeleton-hero">
        <div className="skeleton-ring" />
        <div className="skeleton-lines">
          <div className="skeleton-line skeleton-mid" />
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-line skeleton-wide" />
        </div>
      </div>

      <div className="card skeleton-card skeleton-strip">
        <div className="skeleton-line skeleton-short" />
        <div className="skeleton-chart" />
      </div>

      <div className="card skeleton-card skeleton-advice">
        <div className="skeleton-line skeleton-short" />
        <div className="skeleton-line skeleton-wide" />
        <div className="skeleton-line skeleton-mid" />
      </div>
    </div>
  );
}

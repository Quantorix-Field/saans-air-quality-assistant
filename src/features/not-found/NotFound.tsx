import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/index.js';

export function NotFound() {
  const { t } = useI18n();
  return (
    <section className="section">
      <div className="container">
        <div className="empty-state">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="3" />
            <path d="M28 28l24 24M52 28L28 52" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1 className="not-found-title">{t('notFound.title')}</h1>
          <p>{t('notFound.body')}</p>
          <Link to="/" className="btn btn-primary">
            {t('notFound.home')}
          </Link>
        </div>
      </div>
    </section>
  );
}

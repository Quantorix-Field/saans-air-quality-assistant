import { lazy, Suspense } from 'react';
import { useI18n } from '../i18n/index.js';

const Ask = lazy(() => import('../features/ask/Ask.js').then((m) => ({ default: m.Ask })));

/** Loads the Ask Saans page only when someone opens it, which keeps the first download small. */
export function AskRoute() {
  const { t } = useI18n();
  return (
    <Suspense
      fallback={
        <p className="container muted-note" role="status">
          {t('status.loading')}
        </p>
      }
    >
      <Ask />
    </Suspense>
  );
}

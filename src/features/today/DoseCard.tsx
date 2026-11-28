import type { DoseComparison } from '../../../shared/domain/dose.js';
import { useI18n } from '../../i18n/index.js';

interface DoseCardProps {
  dose: DoseComparison;
  hasN95: boolean;
}

export function DoseCard({ dose, hasN95 }: DoseCardProps) {
  const { t } = useI18n();

  return (
    <section className="card dose-card" aria-labelledby="dose-heading">
      <h2 id="dose-heading">{t('today.doseHeading')}</h2>
      <p className="muted-note">
        {t(hasN95 ? 'today.doseMaskN95' : 'today.doseEstimateNote')}
      </p>

      <div className="dose-metrics">
        <div className="dose-metric">
          <span className="dose-metric-label">{t('today.doseNow')}</span>
          <span className="dose-metric-value">
            {t('today.doseValue', { ug: String(dose.nowUg) })}
          </span>
        </div>
        <div className="dose-metric">
          <span className="dose-metric-label">{t('today.doseBest')}</span>
          <span className="dose-metric-value">
            {t('today.doseValue', { ug: String(dose.bestUg) })}
          </span>
        </div>
      </div>

      {dose.savedUg > 0 && (
        <p className="dose-saved">
          {t('today.doseSaved', {
            ug: String(dose.savedUg),
            percent: String(dose.savedPercent),
          })}
        </p>
      )}
    </section>
  );
}

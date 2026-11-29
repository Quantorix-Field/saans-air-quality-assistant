import { useI18n } from '../../i18n/index.js';
import type { CommuteImpact } from '../../../shared/domain/impact.js';
import type { GreenerDose, GreenerModel } from './greenerModel.js';

function ImpactCard({ impact }: { impact: CommuteImpact }) {
  const { t } = useI18n();
  const { savedKgPerMonth, savedLitresPerMonth } = impact;
  return (
    <section className="card plan-card" aria-labelledby="greener-impact-heading">
      <h2 id="greener-impact-heading">{t('greener.impactHeading')}</h2>
      <p>{t('greener.monthlyKm', { km: String(impact.monthlyKm) })}</p>
      <p>{t('greener.fromTo', { from: String(impact.fromKgPerMonth), to: String(impact.toKgPerMonth) })}</p>
      {savedKgPerMonth > 0 && <p className="dose-saved">{t('greener.saved', { kg: String(savedKgPerMonth) })}</p>}
      {savedLitresPerMonth > 0 && <p>{t('greener.litres', { litres: String(savedLitresPerMonth) })}</p>}
      {savedKgPerMonth < 0 && <p>{t('greener.more', { kg: String(Math.abs(savedKgPerMonth)) })}</p>}
      {savedKgPerMonth === 0 && <p>{t('greener.noChange')}</p>}
      <p className="muted-note">{t('greener.estimateNote')}</p>
    </section>
  );
}

function DoseLines({ dose }: { dose: GreenerDose }) {
  const { t } = useI18n();
  const { trip, clean } = dose;
  if (!trip) return <p className="muted-note">{t('greener.noDose')}</p>;
  const ug = String(Math.abs(trip.deltaUg));
  return (
    <>
      <p>{t('greener.tripTime', { from: String(trip.fromMinutes), to: String(trip.toMinutes) })}</p>
      <p>{t('greener.doseToday', { from: String(trip.fromUg), to: String(trip.toUg) })}</p>
      {trip.deltaUg > 0 && <p>{t('greener.doseUp', { ug })}</p>}
      {trip.deltaUg < 0 && <p>{t('greener.doseDown', { ug })}</p>}
      {trip.deltaUg > 0 && clean && (
        <p>
          {t('greener.cleanWindow', {
            window: t('today.bestWindowItem', {
              day: t(`today.day.${clean.window.day}`),
              from: clean.window.from,
              to: clean.window.to,
              pm25: String(Math.round(clean.window.meanPm25)),
            }),
            ug: String(clean.trip.toUg),
          })}
        </p>
      )}
    </>
  );
}

/** Climate figures always show; the breathing figures wait for air data. */
export function GreenerResults({ model }: { model: GreenerModel }) {
  const { t } = useI18n();
  return (
    <div className="plan-results">
      <ImpactCard impact={model.impact} />
      {model.dose && (
        <section className="card plan-card" aria-labelledby="greener-dose-heading">
          <h2 id="greener-dose-heading">{t('greener.doseHeading')}</h2>
          <DoseLines dose={model.dose} />
          <p className="muted-note">{t('today.modelNote')}</p>
        </section>
      )}
    </div>
  );
}

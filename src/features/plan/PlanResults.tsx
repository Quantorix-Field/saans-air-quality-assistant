import { WHO_24H_GUIDELINE } from '../../../shared/domain/assumptions.js';
import { useI18n } from '../../i18n/index.js';
import { DoseCard } from '../today/DoseCard.js';
import type { PlanChoice, PlanModel } from './planModel.js';

function AirNow({ model }: { model: PlanModel }) {
  const { t } = useI18n();
  return (
    <section className="card plan-card" aria-labelledby="plan-now-heading">
      <h2 id="plan-now-heading">{t('plan.nowHeading')}</h2>
      {model.pm25Now === null || model.whoMultiple === null ? (
        <p>{t('plan.noReading')}</p>
      ) : (
        <>
          <p>{t('plan.pm25Now', { pm25: String(Math.round(model.pm25Now)) })}</p>
          <p>
            {t('plan.whoMultiple', {
              times: String(model.whoMultiple),
              guideline: String(WHO_24H_GUIDELINE.pm25),
            })}
          </p>
        </>
      )}
    </section>
  );
}

function WindowList({ model }: { model: PlanModel }) {
  const { t } = useI18n();
  if (model.windows.length === 0) return <p className="muted-note">{t('today.noWindows')}</p>;
  return (
    <ul className="plan-list">
      {model.windows.map((w) => (
        <li key={`${w.date}-${w.from}`}>
          {t('today.bestWindowItem', {
            day: t(`today.day.${w.day}`),
            from: w.from,
            to: w.to,
            pm25: String(Math.round(w.meanPm25)),
          })}
        </li>
      ))}
    </ul>
  );
}

function WorstList({ model }: { model: PlanModel }) {
  const { t } = useI18n();
  if (model.worstHours.length === 0) return <p className="muted-note">{t('today.noWorstHours')}</p>;
  return (
    <ul className="plan-list">
      {model.worstHours.map((h) => (
        <li key={`${h.date}-${h.timeLabel}`}>
          {t('today.worstHourItem', {
            day: t(`today.day.${h.day}`),
            time: h.timeLabel,
            pm25: String(Math.round(h.pm25)),
          })}
        </li>
      ))}
    </ul>
  );
}

function Windows({ model, choice }: { model: PlanModel; choice: PlanChoice }) {
  const { t } = useI18n();
  return (
    <section className="card plan-card" aria-labelledby="plan-windows-heading">
      <h2 id="plan-windows-heading">{t('plan.windowsHeading')}</h2>
      <WindowList model={model} />
      <p className="muted-note">
        {t('plan.windowsNote', { minutes: String(choice.minutes), hours: String(model.windowHours) })}
      </p>
      <h3>{t('today.worstHoursHeading')}</h3>
      <WorstList model={model} />
    </section>
  );
}

function Dose({ model, choice, hasN95 }: { model: PlanModel; choice: PlanChoice; hasN95: boolean }) {
  const { t } = useI18n();
  if (!model.dose) {
    return (
      <section className="card plan-card" aria-labelledby="plan-dose-heading">
        <h2 id="plan-dose-heading">{t('plan.doseHeading')}</h2>
        <p>{t('plan.noDose')}</p>
      </section>
    );
  }
  const note = t(hasN95 ? 'plan.doseNoteMask' : 'plan.doseNote', {
    activity: t(`plan.activity.${choice.activity}`),
    minutes: String(choice.minutes),
  });
  return (
    <>
      <DoseCard dose={model.dose} hasN95={hasN95} heading={t('plan.doseHeading')} note={note} />
      {model.dose.savedUg === 0 && <p className="muted-note">{t('plan.doseSame')}</p>}
      {choice.activity !== 'walk' && <p className="muted-note">{t('plan.exerciseNote')}</p>}
    </>
  );
}

interface PlanResultsProps {
  model: PlanModel;
  choice: PlanChoice;
  hasN95: boolean;
}

/** The air now, the cleanest windows for the chosen outing, and the dose now versus in the best window. */
export function PlanResults({ model, choice, hasN95 }: PlanResultsProps) {
  const { t } = useI18n();
  return (
    <div className="plan-results">
      <AirNow model={model} />
      <Windows model={model} choice={choice} />
      <Dose model={model} choice={choice} hasN95={hasN95} />
      <p className="muted-note">{t('today.medicalNote')}</p>
    </div>
  );
}

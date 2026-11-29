import type { ReactNode } from 'react';
import type { CommuteMode } from '../../../shared/domain/types.js';
import { useI18n } from '../../i18n/index.js';
import {
  DAYS_OPTIONS,
  FROM_MODES,
  KM_OPTIONS,
  pickOption,
  TO_MODES,
  type GreenerChoice,
} from './greenerModel.js';

interface SelectFieldProps {
  id: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}

function SelectField({ id, label, value, onChange, children }: SelectFieldProps) {
  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="form-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

function ModeOptions({ modes }: { modes: readonly CommuteMode[] }) {
  const { t } = useI18n();
  return (
    <>
      {modes.map((mode) => (
        <option key={mode} value={mode}>
          {t(`profile.commute.${mode}`)}
        </option>
      ))}
    </>
  );
}

interface GreenerFormProps {
  choice: GreenerChoice;
  onChange: (choice: GreenerChoice) => void;
}

function ModeFields({ choice, onChange }: GreenerFormProps) {
  const { t } = useI18n();
  return (
    <>
      <SelectField
        id="greener-from"
        label={t('greener.from')}
        value={choice.from}
        onChange={(v) => onChange({ ...choice, from: pickOption(FROM_MODES, v, choice.from) })}
      >
        <ModeOptions modes={FROM_MODES} />
      </SelectField>
      <SelectField
        id="greener-to"
        label={t('greener.to')}
        value={choice.to}
        onChange={(v) => onChange({ ...choice, to: pickOption(TO_MODES, v, choice.to) })}
      >
        <ModeOptions modes={TO_MODES} />
      </SelectField>
    </>
  );
}

function TripFields({ choice, onChange }: GreenerFormProps) {
  const { t } = useI18n();
  return (
    <>
      <SelectField
        id="greener-km"
        label={t('greener.km')}
        value={choice.km}
        onChange={(v) => onChange({ ...choice, km: pickOption(KM_OPTIONS, v, choice.km) })}
      >
        {KM_OPTIONS.map((km) => (
          <option key={km} value={km}>
            {t('greener.kmOption', { km: String(km) })}
          </option>
        ))}
      </SelectField>
      <SelectField
        id="greener-days"
        label={t('greener.days')}
        value={choice.daysPerWeek}
        onChange={(v) => onChange({ ...choice, daysPerWeek: pickOption(DAYS_OPTIONS, v, choice.daysPerWeek) })}
      >
        {DAYS_OPTIONS.map((days) => (
          <option key={days} value={days}>
            {days}
          </option>
        ))}
      </SelectField>
    </>
  );
}

/** The two modes, the distance and the days. Plain native selects, so every control is labelled and keyboard-ready. */
export function GreenerForm(props: GreenerFormProps) {
  return (
    <div className="card form-stack plan-choices">
      <ModeFields {...props} />
      <TripFields {...props} />
    </div>
  );
}

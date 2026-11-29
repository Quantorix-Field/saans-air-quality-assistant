import { useI18n } from '../../i18n/index.js';
import {
  PLAN_ACTIVITIES,
  PLAN_MINUTES,
  type PlanActivity,
  type PlanChoice,
  type PlanMinutes,
} from './planModel.js';

interface ChoiceOption<T> {
  value: T;
  label: string;
}

interface ChoiceGroupProps<T extends string | number> {
  name: string;
  legend: string;
  options: readonly ChoiceOption<T>[];
  value: T;
  onSelect: (value: T) => void;
}

function ChoiceGroup<T extends string | number>({ name, legend, options, value, onSelect }: ChoiceGroupProps<T>) {
  return (
    <fieldset className="form-fieldset">
      <legend className="form-legend">{legend}</legend>
      <div className="form-radio-group">
        {options.map((option) => (
          <label key={option.value} className="form-check-label">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onSelect(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface PlanChoicesProps {
  choice: PlanChoice;
  onChange: (choice: PlanChoice) => void;
}

/** How long the person will be out and what they will do. Both are plain radio groups. */
export function PlanChoices({ choice, onChange }: PlanChoicesProps) {
  const { t } = useI18n();
  const minuteOptions = PLAN_MINUTES.map((minutes) => ({ value: minutes, label: t(`plan.minutes.${minutes}`) }));
  const activityOptions = PLAN_ACTIVITIES.map((activity) => ({
    value: activity,
    label: t(`plan.activity.${activity}`),
  }));

  return (
    <div className="card form-stack plan-choices">
      <ChoiceGroup<PlanMinutes>
        name="plan-minutes"
        legend={t('plan.duration')}
        options={minuteOptions}
        value={choice.minutes}
        onSelect={(minutes) => onChange({ ...choice, minutes })}
      />
      <ChoiceGroup<PlanActivity>
        name="plan-activity"
        legend={t('plan.activity')}
        options={activityOptions}
        value={choice.activity}
        onSelect={(activity) => onChange({ ...choice, activity })}
      />
    </div>
  );
}

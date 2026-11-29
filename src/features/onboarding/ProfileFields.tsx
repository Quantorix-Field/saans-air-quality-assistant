import type { TFn } from '../../i18n/index.js';
import { AGE_GROUPS, COMMUTE_MODES, CONDITIONS } from './profileDraft.js';
import type { AgeGroup, CommuteMode, Condition } from './profileDraft.js';

function formatHour(h: number): string {
  return `${String(h).padStart(2, '0')}:00`;
}

function buildTimeOptions(start: number, end: number): number[] {
  const opts: number[] = [];
  for (let i = start; i <= end; i++) opts.push(i);
  return opts;
}

export function AgeGroupFieldset({ value, onChange, t }: { value: AgeGroup; onChange: (v: AgeGroup) => void; t: TFn }) {
  return (
    <fieldset className="form-fieldset">
      <legend className="form-legend">{t('profile.ageGroup')}</legend>
      <div className="form-radio-group">
        {AGE_GROUPS.map((ag) => (
          <label key={ag} className="form-check-label">
            <input type="radio" name="ageGroup" value={ag} checked={value === ag} onChange={() => onChange(ag)} />
            {t(`profile.ageGroup.${ag}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ConditionsFieldset({ selected, onToggle, t }: {
  selected: Condition[];
  onToggle: (c: Condition, checked: boolean) => void;
  t: TFn;
}) {
  return (
    <fieldset className="form-fieldset">
      <legend className="form-legend">{t('profile.conditions')}</legend>
      <div className="form-checkbox-group">
        {CONDITIONS.map((c) => (
          <label key={c} className="form-check-label">
            <input
              type="checkbox"
              checked={selected.includes(c)}
              onChange={(e) => onToggle(c, e.target.checked)}
            />
            {t(`profile.conditions.${c}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CommuteSelect({ value, onChange, t }: { value: CommuteMode; onChange: (m: CommuteMode) => void; t: TFn }) {
  return (
    <div className="form-group">
      <label className="form-label" htmlFor="commute-select">{t('profile.commute')}</label>
      <select
        id="commute-select"
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value as CommuteMode)}
      >
        {COMMUTE_MODES.map((m) => (
          <option key={m} value={m}>{t(`profile.commute.${m}`)}</option>
        ))}
      </select>
    </div>
  );
}

export function GearCheckboxes({ hasPurifier, hasN95, onPurifier, onN95, t }: {
  hasPurifier: boolean;
  hasN95: boolean;
  onPurifier: (v: boolean) => void;
  onN95: (v: boolean) => void;
  t: TFn;
}) {
  return (
    <div className="form-checkbox-group">
      <label className="form-check-label">
        <input type="checkbox" checked={hasPurifier} onChange={(e) => onPurifier(e.target.checked)} />
        {t('profile.purifier')}
      </label>
      <label className="form-check-label">
        <input type="checkbox" checked={hasN95} onChange={(e) => onN95(e.target.checked)} />
        {t('profile.n95')}
      </label>
    </div>
  );
}

function TimeSelect({ id, label, value, min, max, selectRef, errorId, onChange }: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  selectRef?: React.RefObject<HTMLSelectElement>;
  errorId?: string;
  onChange: (h: number) => void;
}) {
  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label}</label>
      <select
        id={id}
        className="form-select"
        ref={selectRef}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={errorId}
        aria-invalid={errorId ? true : undefined}
      >
        {buildTimeOptions(min, max).map((h) => <option key={h} value={h}>{formatHour(h)}</option>)}
      </select>
    </div>
  );
}

export function OutdoorHoursFieldset({ start, end, onStart, onEnd, timeError, startRef, t }: {
  start: number;
  end: number;
  onStart: (h: number) => void;
  onEnd: (h: number) => void;
  timeError: string;
  startRef: React.RefObject<HTMLSelectElement>;
  t: TFn;
}) {
  const errId = timeError ? 'outdoor-time-error' : undefined;
  return (
    <fieldset className="form-fieldset">
      <legend className="form-legend">{t('profile.outdoorHours')}</legend>
      <div className="outdoor-hours-row">
        <TimeSelect id="outdoor-start" label={t('profile.outdoorStart')} value={start} min={0} max={23} selectRef={startRef} errorId={errId} onChange={onStart} />
        <TimeSelect id="outdoor-end" label={t('profile.outdoorEnd')} value={end} min={1} max={24} errorId={errId} onChange={onEnd} />
      </div>
      {timeError && <p id="outdoor-time-error" className="form-error">{timeError}</p>}
    </fieldset>
  );
}

export function ProfileNotes({ t }: { t: TFn }) {
  return (
    <div className="form-group">
      <p className="form-note">{t('profile.deviceNote')}</p>
      <p className="form-note">{t('profile.medicalNote')}</p>
    </div>
  );
}

import { useI18n } from '../../i18n/index.js';
import {
  AgeGroupFieldset,
  CommuteSelect,
  ConditionsFieldset,
  GearCheckboxes,
  OutdoorHoursFieldset,
  ProfileNotes,
} from './ProfileFields.js';
import { DEFAULTS, useProfileDraft, useProfileSubmit } from './profileDraft.js';
import type { ProfileInput } from './profileDraft.js';

interface Props {
  initial?: ProfileInput;
  onSubmit: (profile: ProfileInput) => void;
  submitLabel?: string;
}

export function ProfileForm({ initial, onSubmit, submitLabel }: Props) {
  const { t } = useI18n();
  const draft = useProfileDraft(initial ?? DEFAULTS);
  const { timeError, startRef, handleSubmit } = useProfileSubmit(draft.candidate, onSubmit, t);

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <AgeGroupFieldset value={draft.ageGroup} onChange={draft.setAgeGroup} t={t} />
      <ConditionsFieldset selected={draft.conditions} onToggle={draft.toggleCondition} t={t} />
      <CommuteSelect value={draft.commuteMode} onChange={draft.setCommuteMode} t={t} />
      <GearCheckboxes
        hasPurifier={draft.hasPurifier}
        hasN95={draft.hasN95}
        onPurifier={draft.setHasPurifier}
        onN95={draft.setHasN95}
        t={t}
      />
      <OutdoorHoursFieldset
        start={draft.start}
        end={draft.end}
        onStart={draft.setStart}
        onEnd={draft.setEnd}
        timeError={timeError}
        startRef={startRef}
        t={t}
      />
      <ProfileNotes t={t} />
      <button type="submit" className="btn btn-primary">{submitLabel ?? t('profile.submit')}</button>
    </form>
  );
}

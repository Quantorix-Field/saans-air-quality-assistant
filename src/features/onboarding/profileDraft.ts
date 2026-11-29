import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { z } from 'zod';
import { ProfileInputSchema } from '../../../shared/schemas.js';
import type { TFn } from '../../i18n/index.js';

export type ProfileInput = z.infer<typeof ProfileInputSchema>;
export type CommuteMode = ProfileInput['commuteMode'];
export type Condition = ProfileInput['conditions'][number];
export type AgeGroup = ProfileInput['ageGroup'];

export const DEFAULTS: ProfileInput = {
  ageGroup: 'adult',
  conditions: [],
  commuteMode: 'metro',
  hasPurifier: false,
  hasN95: false,
  outdoorHours: { start: 5, end: 21 },
};

export const AGE_GROUPS: AgeGroup[] = ['child', 'adult', 'senior'];
export const CONDITIONS: Condition[] = ['asthmaCopd', 'heart', 'pregnancy'];
export const COMMUTE_MODES: CommuteMode[] = [
  'walk', 'cycle', 'twoWheeler', 'carPetrol', 'carDiesel',
  'bus', 'metro', 'eTwoWheeler', 'workFromHome',
];

/** Editable copy of the profile: one state value per field, plus the combined candidate to validate. */
export function useProfileDraft(init: ProfileInput) {
  const [ageGroup, setAgeGroup] = useState(init.ageGroup);
  const [conditions, setConditions] = useState<Condition[]>(init.conditions);
  const [commuteMode, setCommuteMode] = useState<CommuteMode>(init.commuteMode);
  const [hasPurifier, setHasPurifier] = useState(init.hasPurifier);
  const [hasN95, setHasN95] = useState(init.hasN95);
  const [start, setStart] = useState(init.outdoorHours.start);
  const [end, setEnd] = useState(init.outdoorHours.end);

  function toggleCondition(c: Condition, checked: boolean) {
    setConditions((prev) => (checked ? [...prev, c] : prev.filter((x) => x !== c)));
  }

  const candidate = { ageGroup, conditions, commuteMode, hasPurifier, hasN95, outdoorHours: { start, end } };
  return {
    candidate,
    ageGroup, setAgeGroup,
    conditions, toggleCondition,
    commuteMode, setCommuteMode,
    hasPurifier, setHasPurifier,
    hasN95, setHasN95,
    start, setStart,
    end, setEnd,
  };
}

/** Validates the draft on submit; on failure shows the time error and focuses the start-time select. */
export function useProfileSubmit(
  candidate: unknown,
  onSubmit: (profile: ProfileInput) => void,
  t: TFn,
) {
  const [timeError, setTimeError] = useState('');
  const startRef = useRef<HTMLSelectElement>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = ProfileInputSchema.safeParse(candidate);
    if (!result.success) {
      setTimeError(t('profile.timeError'));
      startRef.current?.focus();
      return;
    }
    setTimeError('');
    onSubmit(result.data);
  }

  return { timeError, startRef, handleSubmit };
}

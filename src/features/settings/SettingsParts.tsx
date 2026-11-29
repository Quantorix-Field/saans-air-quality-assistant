import { useEffect } from 'react';
import type { Place } from '../../../shared/schemas.js';
import type { TFn } from '../../i18n/index.js';
import { PlaceSearch } from '../onboarding/PlaceSearch.js';
import { ProfileForm } from '../onboarding/ProfileForm.js';
import { placeLabel } from '../onboarding/placeLabel.js';
import type { ProfileInput } from '../onboarding/profileDraft.js';

export type EditTarget = 'place' | 'profile';

export function formatProfileSummary(profile: ProfileInput, t: TFn): string {
  const parts: string[] = [
    t(`profile.ageGroup.${profile.ageGroup}`),
    ...profile.conditions.map((c) => t(`profile.conditions.${c}`)),
    t(`profile.commute.${profile.commuteMode}`),
  ];
  if (profile.hasPurifier) parts.push(t('profile.purifier'));
  if (profile.hasN95) parts.push(t('profile.n95'));
  const start = `${String(profile.outdoorHours.start).padStart(2, '0')}:00`;
  const end = `${String(profile.outdoorHours.end).padStart(2, '0')}:00`;
  parts.push(`${start}–${end}`);
  return parts.join(', ');
}

export function DeleteDataDialog({ dialogRef, onCancel, onConfirm, t }: {
  dialogRef: React.RefObject<HTMLDialogElement>;
  onCancel: () => void;
  onConfirm: () => void;
  t: TFn;
}) {
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && el.hasAttribute('open')) {
        e.preventDefault();
        el.close();
      }
    };
    el.addEventListener('keydown', onKeyDown);
    return () => el.removeEventListener('keydown', onKeyDown);
  }, [dialogRef]);

  return (
    <dialog ref={dialogRef} className="confirm-dialog" onClose={onCancel}>
      <h2 className="confirm-dialog-title">{t('settings.deleteConfirmTitle')}</h2>
      <p className="confirm-dialog-body">{t('settings.deleteConfirmBody')}</p>
      <div className="confirm-dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={() => dialogRef.current?.close()}>
          {t('settings.deleteCancel')}
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          {t('settings.deleteConfirm')}
        </button>
      </div>
    </dialog>
  );
}

export function EditSection({ mode, place, profile, onPlace, onProfile, onCancel, t }: {
  mode: EditTarget;
  place: Place | undefined;
  profile: ProfileInput | undefined;
  onPlace: (p: Place) => void;
  onProfile: (prof: ProfileInput) => void;
  onCancel: () => void;
  t: TFn;
}) {
  const titleKey = mode === 'place' ? 'settings.changePlace' : 'settings.editProfile';
  return (
    <section className="section">
      <div className="container">
        <div className="card onboarding-card">
          <h1>{t(titleKey)}</h1>
          <button type="button" className="btn btn-ghost onboarding-back" onClick={onCancel}>
            {t('settings.cancel')}
          </button>
          {mode === 'place' ? (
            <PlaceSearch onSelect={onPlace} />
          ) : (
            <ProfileForm initial={profile} onSubmit={onProfile} submitLabel={t('settings.saveProfile')} />
          )}
          {mode === 'place' && place && <p className="form-note">{placeLabel(place)}</p>}
        </div>
      </div>
    </section>
  );
}

export function SettingsRow({ title, value, actionLabel, onAction }: {
  title: string;
  value: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="settings-section">
      <h2 className="form-label">{title}</h2>
      <p>{value}</p>
      <div className="settings-row">
        <button type="button" className="btn btn-secondary" onClick={onAction}>{actionLabel}</button>
      </div>
    </div>
  );
}

import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Place } from '../../../shared/schemas.js';
import type { TFn } from '../../i18n/index.js';
import { placeLabel } from '../onboarding/placeLabel.js';
import type { ProfileInput } from '../onboarding/profileDraft.js';
import { DeleteDataDialog, SettingsRow, formatProfileSummary } from './SettingsParts.js';
import type { EditTarget } from './SettingsParts.js';

/** Refs and handlers for the delete-everything dialog; focus returns to the button unless data was deleted. */
function useDeleteDialog(clearAll: () => void) {
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const deletingRef = useRef(false);

  function handleDialogClose() {
    if (!deletingRef.current) deleteButtonRef.current?.focus();
    deletingRef.current = false;
  }

  function handleConfirmDelete() {
    deletingRef.current = true;
    clearAll();
    dialogRef.current?.close();
    void navigate('/app');
  }

  return { dialogRef, deleteButtonRef, handleDialogClose, handleConfirmDelete };
}

interface Props {
  place: Place | undefined;
  profile: ProfileInput | undefined;
  onEdit: (target: EditTarget) => void;
  onClearAll: () => void;
  t: TFn;
}

export function SettingsOverview({ place, profile, onEdit, onClearAll, t }: Props) {
  const del = useDeleteDialog(onClearAll);
  const placeText = place ? placeLabel(place) : t('settings.noPlace');
  const profileText = profile ? formatProfileSummary(profile, t) : t('settings.noProfile');

  return (
    <section className="section">
      <div className="container">
        <h1>{t('settings.title')}</h1>
        <SettingsRow title={t('settings.yourPlace')} value={placeText} actionLabel={t('settings.changePlace')} onAction={() => onEdit('place')} />
        <SettingsRow title={t('settings.yourProfile')} value={profileText} actionLabel={t('settings.editProfile')} onAction={() => onEdit('profile')} />
        <div className="settings-section">
          <button type="button" className="btn btn-ghost" ref={del.deleteButtonRef} onClick={() => del.dialogRef.current?.showModal()}>
            {t('settings.deleteData')}
          </button>
        </div>
      </div>
      <DeleteDataDialog dialogRef={del.dialogRef} onCancel={del.handleDialogClose} onConfirm={del.handleConfirmDelete} t={t} />
    </section>
  );
}

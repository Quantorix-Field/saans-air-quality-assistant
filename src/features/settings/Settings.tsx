import { useState } from 'react';
import { useAppState } from '../../app/AppState.js';
import { useI18n } from '../../i18n/index.js';
import { SettingsOverview } from './SettingsOverview.js';
import { EditSection } from './SettingsParts.js';
import type { EditTarget } from './SettingsParts.js';

export function Settings() {
  const { place, profile, setPlace, setProfile, clearAll } = useAppState();
  const { t } = useI18n();
  const [editing, setEditing] = useState<EditTarget | null>(null);

  if (editing !== null) {
    return (
      <EditSection
        mode={editing}
        place={place}
        profile={profile}
        onPlace={(p) => { setPlace(p); setEditing(null); }}
        onProfile={(prof) => { setProfile(prof); setEditing(null); }}
        onCancel={() => setEditing(null)}
        t={t}
      />
    );
  }

  return <SettingsOverview place={place} profile={profile} onEdit={setEditing} onClearAll={clearAll} t={t} />;
}

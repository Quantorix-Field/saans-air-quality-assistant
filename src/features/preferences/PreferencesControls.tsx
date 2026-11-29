import type { ChangeEvent } from 'react';
import type { Language } from '../../../shared/domain/types.js';
import { useI18n } from '../../i18n/index.js';
import type { MessageKey } from '../../i18n/index.js';
import { TEXT_SCALE_VALUES } from './prefs.js';
import type { TextScale, Theme } from './usePreferences.js';

interface PreferencesControlsProps {
  theme: Theme;
  textScale: TextScale;
  motionOff: boolean;
  language: Language;
  onTheme: (t: Theme) => void;
  onTextScale: (s: TextScale) => void;
  onToggleMotion: () => void;
  onLanguage: (l: Language) => void;
}

const THEMES: { value: Theme; labelKey: MessageKey }[] = [
  { value: 'system', labelKey: 'prefs.theme.system' },
  { value: 'light', labelKey: 'prefs.theme.light' },
  { value: 'dark', labelKey: 'prefs.theme.dark' },
];

const SCALES = [1, 2, 3, 4] as const;

function handleLanguageChange(
  e: ChangeEvent<HTMLSelectElement>,
  onLanguage: (l: Language) => void,
): void {
  const val = e.target.value;
  if (val === 'en' || val === 'hi') {
    onLanguage(val);
  }
}

function ThemeControl({ theme, onTheme }: { theme: Theme; onTheme: (t: Theme) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="fieldset-plain">
      <legend className="visually-hidden">{t('prefs.theme')}</legend>
      <div className="segmented-group">
        {THEMES.map(({ value, labelKey }) => (
          <span key={value}>
            <input
              type="radio"
              name="theme"
              id={`theme-${value}`}
              value={value}
              checked={theme === value}
              onChange={() => onTheme(value)}
            />
            <label htmlFor={`theme-${value}`}>{t(labelKey)}</label>
          </span>
        ))}
      </div>
    </fieldset>
  );
}

function TextSizeControl({
  textScale,
  onTextScale,
}: {
  textScale: TextScale;
  onTextScale: (s: TextScale) => void;
}) {
  const { t } = useI18n();
  const scaleIdx = SCALES.indexOf(textScale);
  return (
    <div className="text-size-controls" role="group" aria-label={t('prefs.textSize')}>
      <button
        type="button"
        onClick={() => onTextScale(SCALES[Math.max(0, scaleIdx - 1)] ?? 1)}
        disabled={textScale === 1}
      >
        {t('prefs.smaller')}
      </button>
      <span aria-live="polite" aria-atomic="true" className="visually-hidden">
        {t('prefs.textSizeValue', { value: TEXT_SCALE_VALUES[textScale] })}
      </span>
      <button
        type="button"
        onClick={() => onTextScale(SCALES[Math.min(SCALES.length - 1, scaleIdx + 1)] ?? 4)}
        disabled={textScale === 4}
      >
        {t('prefs.larger')}
      </button>
    </div>
  );
}

function LanguageControl({
  language,
  onLanguage,
}: {
  language: Language;
  onLanguage: (l: Language) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="language-control">
      <label htmlFor="lang-select">{t('prefs.language')}</label>
      <select
        id="lang-select"
        value={language}
        onChange={(e) => handleLanguageChange(e, onLanguage)}
      >
        <option value="en" lang="en">English</option>
        <option value="hi" lang="hi">हिन्दी</option>
      </select>
    </div>
  );
}

export function PreferencesControls(props: PreferencesControlsProps) {
  const { t } = useI18n();
  return (
    <div className="footer-prefs">
      <ThemeControl theme={props.theme} onTheme={props.onTheme} />
      <TextSizeControl textScale={props.textScale} onTextScale={props.onTextScale} />
      <LanguageControl language={props.language} onLanguage={props.onLanguage} />
      <button
        type="button"
        className="btn btn-ghost btn-compact"
        aria-pressed={props.motionOff}
        onClick={props.onToggleMotion}
      >
        {props.motionOff ? t('prefs.resume') : t('prefs.pause')}
      </button>
    </div>
  );
}

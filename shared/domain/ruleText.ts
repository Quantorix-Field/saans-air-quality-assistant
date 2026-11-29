import { BAND_LABELS } from './bandLabels.js';
import type { BandKey } from './bands.js';
import { RULE_TEXT_EN, type RuleText } from './ruleText.en.js';
import { RULE_TEXT_HI } from './ruleText.hi.js';
import type { Action, RuleCategory, RuleId } from './rules.js';
import type { Language } from './types.js';

export { BAND_LABELS };
export type { RuleText };

/** Server and tests only: the browser never imports this file. */
export const RULE_TEXT: Record<Language, Record<RuleId, RuleText>> = {
  en: RULE_TEXT_EN,
  hi: RULE_TEXT_HI,
};

export interface RenderedAction {
  id: RuleId;
  category: RuleCategory;
  title: string;
  why: string;
}

function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Turns an action into text in the chosen language. */
export function renderAction(
  action: Action,
  language: Language,
  naqi: { index: number; band: BandKey },
): RenderedAction {
  const values = {
    ...action.params,
    band: BAND_LABELS[language][naqi.band],
    index: naqi.index,
  };
  const text = RULE_TEXT[language][action.id];
  return {
    id: action.id,
    category: action.category,
    title: fill(text.title, values),
    why: fill(text.why, values),
  };
}

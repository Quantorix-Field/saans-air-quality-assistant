import type { BandKey } from './bands.js';
import type { Language } from './types.js';

export const BAND_LABELS: Record<Language, Record<BandKey, string>> = {
  en: {
    good: 'Good',
    satisfactory: 'Satisfactory',
    moderate: 'Moderate',
    poor: 'Poor',
    veryPoor: 'Very Poor',
    severe: 'Severe',
  },
  hi: {
    good: 'अच्छा',
    satisfactory: 'संतोषजनक',
    moderate: 'मध्यम',
    poor: 'खराब',
    veryPoor: 'बहुत खराब',
    severe: 'गंभीर',
  },
};

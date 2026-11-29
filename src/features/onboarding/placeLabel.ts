import type { Place } from '../../../shared/schemas.js';

/** "Name, Region, Country", leaving out any empty part. */
export function placeLabel(p: Place): string {
  return [p.name, p.region, p.country].filter(Boolean).join(', ');
}

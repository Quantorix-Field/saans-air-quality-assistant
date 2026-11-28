import type { NaqiResult } from '../../../shared/domain/naqi.js';
import type { Pollutant } from '../../../shared/domain/types.js';
import type { MessageKey } from '../../i18n/index.js';
import { useI18n } from '../../i18n/index.js';
import { useAnimatedNumber } from '../../ui/useAnimatedNumber.js';
import { BandIcon, bandClassName } from './BandIcon.js';

const TIER_NAME_KEYS = [
  'today.tier.0.name',
  'today.tier.1.name',
  'today.tier.2.name',
  'today.tier.3.name',
  'today.tier.4.name',
  'today.tier.5.name',
] as const satisfies readonly MessageKey[];

const TIER_MEANING_KEYS = [
  'today.tier.0.meaning',
  'today.tier.1.meaning',
  'today.tier.2.meaning',
  'today.tier.3.meaning',
  'today.tier.4.meaning',
  'today.tier.5.meaning',
] as const satisfies readonly MessageKey[];

const POLLUTANT_KEYS: Record<Pollutant, MessageKey> = {
  pm25: 'today.pollutant.pm25',
  pm10: 'today.pollutant.pm10',
  no2: 'today.pollutant.no2',
  so2: 'today.pollutant.so2',
  o3: 'today.pollutant.o3',
  co: 'today.pollutant.co',
};

interface AqiRingProps {
  naqi: NaqiResult;
  bandLabel: string;
  tier: number;
  usAqi: number | null;
}

function clampTier(tier: number): 0 | 1 | 2 | 3 | 4 | 5 {
  return Math.min(5, Math.max(0, Math.round(tier))) as 0 | 1 | 2 | 3 | 4 | 5;
}

function RingGraphic({ pct }: { pct: number }) {
  return (
    <svg className="aqi-ring-svg" viewBox="0 0 220 220" width="220" height="220" aria-hidden="true">
      <circle className="aqi-ring-track" cx="110" cy="110" r="92" fill="none" strokeWidth="14" />
      <circle
        className="aqi-ring-progress"
        cx="110"
        cy="110"
        r="92"
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${pct} 200`}
        strokeOpacity={pct === 0 ? 0 : 1}
        transform="rotate(-90 110 110)"
      />
    </svg>
  );
}

function RingDetails({ naqi, tier, usAqi }: { naqi: NaqiResult; tier: 0 | 1 | 2 | 3 | 4 | 5; usAqi: number | null }) {
  const { t } = useI18n();
  return (
    <div className="aqi-hero-details">
      <p className="aqi-dominant">
        {t('today.dominant', { pollutant: t(POLLUTANT_KEYS[naqi.dominant]) })}
      </p>
      {usAqi !== null && (
        <p className="aqi-us-aqi">{t('today.usAqi', { value: String(Math.round(usAqi)) })}</p>
      )}
      <div className="aqi-tier-block">
        <span className="chip aqi-tier-chip">
          {t('today.tierChip', { tier: String(tier) })} · {t(TIER_NAME_KEYS[tier])}
        </span>
        <p className="aqi-tier-meaning">{t(TIER_MEANING_KEYS[tier])}</p>
      </div>
      {naqi.partial && <p className="aqi-partial-note">{t('today.partialData')}</p>}
    </div>
  );
}

export function AqiRing({ naqi, bandLabel, tier, usAqi }: AqiRingProps) {
  const { t } = useI18n();
  const animatedIndex = useAnimatedNumber(naqi.index);
  const pct = Math.min(100, Math.max(0, Math.round((naqi.index / 500) * 1000) / 10));
  const safeTier = clampTier(tier);

  return (
    <section className={`card aqi-hero-card ${bandClassName(naqi.band.key)}`} aria-label={t('today.ringLabel')}>
      <div className="aqi-ring-wrap">
        <RingGraphic pct={pct} />
        <div className="aqi-ring-readout">
          <span className="aqi-ring-caption">{t('today.ringLabel')}</span>
          <span className="aqi-ring-number">{animatedIndex}</span>
          <span className="aqi-ring-band">
            <BandIcon band={naqi.band.key} />
            <span>{bandLabel}</span>
          </span>
        </div>
      </div>
      <RingDetails naqi={naqi} tier={safeTier} usAqi={usAqi} />
    </section>
  );
}

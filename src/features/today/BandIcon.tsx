import type { BandKey } from '../../../shared/domain/bands.js';

const BAND_CLASSES: Record<BandKey, string> = {
  good: 'band-good',
  satisfactory: 'band-satisfactory',
  moderate: 'band-moderate',
  poor: 'band-poor',
  veryPoor: 'band-very-poor',
  severe: 'band-severe',
};

export function bandClassName(band: BandKey): string {
  return BAND_CLASSES[band];
}

function BandShape({ band }: { band: BandKey }) {
  switch (band) {
    case 'good':
      return (
        <>
          <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="2" />
          <path d="M6.5 10.2l2.3 2.3 4.7-4.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'satisfactory':
      return <rect x="3.5" y="3.5" width="13" height="13" rx="2.5" stroke="currentColor" strokeWidth="2" />;
    case 'moderate':
      return <polygon points="10,2 18,10 10,18 2,10" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />;
    case 'poor':
      return <polygon points="10,3 18,17 2,17" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />;
    case 'veryPoor':
      return (
        <>
          <polygon points="10,2 18,8 15,17 5,17 2,8" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 7v4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="14" r="1" fill="currentColor" />
        </>
      );
    case 'severe':
      return (
        <>
          <polygon points="6.5,2 13.5,2 18,6.5 18,13.5 13.5,18 6.5,18 2,13.5 2,6.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      );
  }
}

export function BandIcon({ band, size = 18 }: { band: BandKey; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="band-icon"
    >
      <BandShape band={band} />
    </svg>
  );
}

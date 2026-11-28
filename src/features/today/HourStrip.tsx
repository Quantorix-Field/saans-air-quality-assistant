import { useState } from 'react';
import type { MessageKey } from '../../i18n/index.js';
import { useI18n } from '../../i18n/index.js';
import { HourTable } from './HourTable.js';
import type { NextHourPoint, RelativeDay, TodayWindow, TodayWorstHour } from './todayModel.js';

const DAY_KEYS: Record<RelativeDay, MessageKey> = {
  today: 'today.day.today',
  tomorrow: 'today.day.tomorrow',
  later: 'today.day.later',
};

const SVG_W = 640;
const SVG_H = 180;
const PAD_L = 38;
const PAD_R = 18;
const PAD_T = 28;
const PAD_B = 30;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

interface WindowSpan {
  key: string;
  x: number;
  width: number;
}

function buildPolylineSegments(
  points: readonly NextHourPoint[],
  xAt: (i: number) => number,
  yAt: (v: number) => number,
): string[] {
  const segments: string[] = [];
  let current: string[] = [];
  points.forEach((pt, idx) => {
    if (pt.index !== null) {
      current.push(`${xAt(idx).toFixed(1)},${yAt(pt.index).toFixed(1)}`);
    } else if (current.length > 0) {
      if (current.length >= 2) segments.push(current.join(' '));
      current = [];
    }
  });
  if (current.length >= 2) segments.push(current.join(' '));
  return segments;
}

function findWindowSpans(
  points: readonly NextHourPoint[],
  windows: readonly TodayWindow[],
  xAt: (i: number) => number,
  stepW: number,
): WindowSpan[] {
  const spans: WindowSpan[] = [];
  for (const w of windows) {
    const startIdx = points.findIndex(
      (p) => p.time.slice(0, 10) === w.date && p.time.slice(11, 13) === w.from.slice(0, 2),
    );
    if (startIdx < 0) continue;
    const x = Math.max(PAD_L, xAt(startIdx) - stepW / 2);
    const width = Math.min(PAD_L + PLOT_W - x, stepW);
    spans.push({ key: `${w.date}-${w.from}`, x, width: Math.max(18, width) });
  }
  return spans;
}

function computeChartGeometry(points: readonly NextHourPoint[], windows: readonly TodayWindow[]) {
  const validIndices = points.map((p) => p.index).filter((v): v is number => v !== null);
  const rawMax = validIndices.length > 0 ? Math.max(...validIndices) : 100;
  const maxY = Math.min(500, Math.max(100, Math.ceil(rawMax / 50) * 50));
  const denom = Math.max(1, points.length - 1);
  const stepW = PLOT_W / Math.max(1, points.length);
  const xAt = (i: number) => PAD_L + (i / denom) * PLOT_W;
  const yAt = (v: number) => PAD_T + PLOT_H - (Math.min(maxY, Math.max(0, v)) / maxY) * PLOT_H;
  return {
    maxY,
    xAt,
    yAt,
    segments: buildPolylineSegments(points, xAt, yAt),
    spans: findWindowSpans(points, windows, xAt, stepW),
    tickIndices: points.map((_, i) => i).filter((i) => i % 6 === 0 || i === points.length - 1),
  };
}

function SparklineGrid({ maxY, spans, bestLabel }: { maxY: number; spans: WindowSpan[]; bestLabel: string }) {
  return (
    <>
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L + PLOT_W} y2={PAD_T} className="spark-grid" />
      <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} className="spark-grid" />
      <text x={PAD_L - 6} y={PAD_T + 4} textAnchor="end" className="spark-axis">{maxY}</text>
      <text x={PAD_L - 6} y={PAD_T + PLOT_H + 4} textAnchor="end" className="spark-axis">0</text>
      {spans.map((span) => (
        <g key={span.key}>
          <rect x={span.x} y={PAD_T} width={span.width} height={PLOT_H} className="spark-window" />
          <text x={span.x + span.width / 2} y={PAD_T - 6} textAnchor="middle" className="spark-window-label">
            {bestLabel}
          </text>
        </g>
      ))}
    </>
  );
}

function Sparkline({ points, windows }: { points: readonly NextHourPoint[]; windows: readonly TodayWindow[] }) {
  const { t } = useI18n();
  const { maxY, xAt, yAt, segments, spans, tickIndices } = computeChartGeometry(points, windows);

  return (
    <svg className="hour-sparkline" viewBox={`0 0 ${SVG_W} ${SVG_H}`} width="100%" role="img" aria-label={t('today.sparklineLabel')}>
      <SparklineGrid maxY={maxY} spans={spans} bestLabel={t('today.bestLabel')} />
      {points.length > 0 && (
        <g>
          <line x1={xAt(0)} y1={PAD_T} x2={xAt(0)} y2={PAD_T + PLOT_H} className="spark-now-line" strokeDasharray="3 3" />
          <text x={xAt(0)} y={PAD_T - 6} textAnchor="start" className="spark-now-label">{t('today.nowMarker')}</text>
        </g>
      )}
      {segments.map((pts, idx) => (
        <polyline key={idx} points={pts} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="spark-line" />
      ))}
      {points.map((pt, idx) => (pt.index !== null ? <circle key={pt.time} cx={xAt(idx)} cy={yAt(pt.index)} r="3.5" className="spark-dot" /> : null))}
      {tickIndices.map((idx) => (
        <text key={idx} x={xAt(idx)} y={SVG_H - 8} textAnchor={idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'} className="spark-axis">
          {points[idx]?.timeLabel ?? ''}
        </text>
      ))}
    </svg>
  );
}

function HourSummaryLists({ bestWindows, worstHours }: { bestWindows: readonly TodayWindow[]; worstHours: readonly TodayWorstHour[] }) {
  const { t } = useI18n();
  return (
    <div className="hour-lists">
      <div>
        <h3>{t('today.bestWindowsHeading')}</h3>
        {bestWindows.length > 0 ? (
          <ul className="hour-list">
            {bestWindows.map((w) => (
              <li key={`${w.date}-${w.from}`}>
                {t('today.bestWindowItem', { day: t(DAY_KEYS[w.day]), from: w.from, to: w.to, pm25: String(Math.round(w.meanPm25)) })}
              </li>
            ))}
          </ul>
        ) : <p className="muted-note">{t('today.noWindows')}</p>}
      </div>
      <div>
        <h3>{t('today.worstHoursHeading')}</h3>
        {worstHours.length > 0 ? (
          <ul className="hour-list">
            {worstHours.map((h) => (
              <li key={`${h.date}-${h.timeLabel}`}>
                {t('today.worstHourItem', { day: t(DAY_KEYS[h.day]), time: h.timeLabel, pm25: String(Math.round(h.pm25)) })}
              </li>
            ))}
          </ul>
        ) : <p className="muted-note">{t('today.noWorstHours')}</p>}
      </div>
    </div>
  );
}

interface HourStripProps {
  points: readonly NextHourPoint[];
  bestWindows: readonly TodayWindow[];
  worstHours: readonly TodayWorstHour[];
}

export function HourStrip({ points, bestWindows, worstHours }: HourStripProps) {
  const { t } = useI18n();
  const [showTable, setShowTable] = useState(false);

  return (
    <section className="card hour-strip-card" aria-labelledby="hours-heading">
      <div className="hour-strip-header">
        <h2 id="hours-heading">{t('today.hoursHeading')}</h2>
        <button type="button" className="btn btn-secondary" aria-pressed={showTable} onClick={() => setShowTable((prev) => !prev)}>
          {t('today.toggleTable')}
        </button>
      </div>
      {showTable ? <HourTable points={points} /> : <Sparkline points={points} windows={bestWindows} />}
      <HourSummaryLists bestWindows={bestWindows} worstHours={worstHours} />
    </section>
  );
}

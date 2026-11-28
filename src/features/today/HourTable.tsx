import { useI18n } from '../../i18n/index.js';
import { BandIcon, bandClassName } from './BandIcon.js';
import type { NextHourPoint } from './todayModel.js';

function HourRow({ point }: { point: NextHourPoint }) {
  const { t } = useI18n();
  return (
    <tr className={point.isNow ? 'hour-row-now' : undefined}>
      <th scope="row">
        {point.timeLabel}
        {point.isNow ? ` ${t('today.nowTag')}` : ''}
      </th>
      <td>{point.index !== null ? String(point.index) : '—'}</td>
      <td>
        {point.band && point.bandLabel ? (
          <span className={`band-inline ${bandClassName(point.band.key)}`}>
            <BandIcon band={point.band.key} size={16} />
            <span>{point.bandLabel}</span>
          </span>
        ) : (
          '—'
        )}
      </td>
      <td>{point.pm25 !== null ? `${String(Math.round(point.pm25))} µg/m³` : '—'}</td>
    </tr>
  );
}

export function HourTable({ points }: { points: readonly NextHourPoint[] }) {
  const { t } = useI18n();

  return (
    <div className="hour-table-wrap">
      <table className="hour-table">
        <caption>{t('today.tableCaption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('today.col.time')}</th>
            <th scope="col">{t('today.col.index')}</th>
            <th scope="col">{t('today.col.band')}</th>
            <th scope="col">{t('today.col.pm25')}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => <HourRow key={point.time} point={point} />)}
        </tbody>
      </table>
    </div>
  );
}

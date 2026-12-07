import { Link, useLocation } from 'react-router';
import { useState } from 'react';
import { PATHS } from '../../../app/paths';
import { Icon } from '../../../components/Icon';
import type { PublicReport } from '../../../types/reports';
import {
  REPORT_TYPE,
  formatEventDate,
  formatLocation,
  reportSummary,
  reportTitle,
  timeAgo,
} from '../format';

export function ReportCard({ report }: { report: PublicReport }) {
  const [imageError, setImageError] = useState(false);
  const { pathname, search } = useLocation();
  const fromDirectory = `${pathname}${search}`;

  const photo = report.photos[0];
  const location = formatLocation(report.location);
  const isReunited = report.status === 'REUNITED';
  const tone = isReunited
    ? 'reunited'
    : report.reportType === 'LOST'
      ? 'lost'
      : 'found';
  const typeLabel = REPORT_TYPE[report.reportType];
  const badgeLabel = isReunited ? 'REUNITED' : typeLabel;

  return (
    <li className={`report-card report-card--${tone}`}>
      <div className="report-card__media">
        {photo && !imageError ? (
          // The title below already names the pet, so the photo is decorative
          <img
            src={photo.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="report-card__no-photo">
            <Icon name="pets" />
            <span>No photo</span>
          </div>
        )}
        <span className="report-card__badge">
          <span className="report-card__badge-dot" aria-hidden="true" />
          {badgeLabel}
        </span>
      </div>

      <div className="report-card__body">
        <div className="report-card__heading">
          <h2 className="report-card__title">
            <Link
              to={PATHS.petDetails(String(report.petReportId))}
              state={{ fromDirectory }}
              className="report-card__link"
            >
              {reportTitle(report)}
            </Link>
          </h2>
          <time className="report-card__posted" dateTime={report.createdAt}>
            {timeAgo(report.createdAt)}
          </time>
        </div>
        <p className="report-card__summary">{reportSummary(report)}</p>
        <div className="report-card__facts">
          <p className="report-card__fact">
            <Icon
              name="location_on"
              className="report-card__icon report-card__icon--accent"
            />
            <span>
              <strong>
                {report.reportType === 'LOST' ? 'Last seen:' : 'Found at:'}
              </strong>{' '}
              {location ?? 'Location not given'}
            </span>
          </p>
          <p className="report-card__fact">
            <Icon
              name="calendar_month"
              className="report-card__icon report-card__icon--accent"
            />
            <span>
              <strong>{typeLabel} on:</strong>{' '}
              {formatEventDate(report.eventDate)}
            </span>
          </p>
          {report.distinctiveFeatures && (
            <p className="report-card__fact">
              <Icon
                name="info"
                className="report-card__icon report-card__icon--info"
              />
              <span>
                <strong>Distinctive:</strong> {report.distinctiveFeatures}
              </span>
            </p>
          )}
        </div>
        <div className="report-card__actions">
          <Link
            to={PATHS.petDetails(String(report.petReportId))}
            state={{ fromDirectory }}
            className="report-card__view"
            tabIndex={-1}
            aria-hidden="true"
          >
            View report
          </Link>
          {report.status === 'ACTIVE' && (
            <span className="report-card__sighting-wrapper">
              <button type="button" className="report-card__sighting" disabled>
                {report.reportType === 'FOUND'
                  ? "I'm the Owner"
                  : 'Report Sighting'}
              </button>
              <span className="report-card__tooltip">
                <Icon name="schedule" />
                <span>Coming soon</span>
              </span>
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

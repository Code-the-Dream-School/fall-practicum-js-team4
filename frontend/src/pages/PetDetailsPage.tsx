import { useQuery } from '@tanstack/react-query';
import { QueryView } from '../components/QueryView';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { PATHS } from '../app/paths';
import { Icon } from '../components/Icon';
import {
  formatEventDate,
  reportTitle,
  PET_TYPE,
  SIZE,
  GENDER,
} from '../features/reports/format';
import { getReportDetailsForViewer } from '../services/reportApi';
import type { PublicReport } from '../types/reports';
import './PetDetailsPage.css';

function ContactSection({
  report,
  isOwner,
}: {
  report: PublicReport;
  isOwner: boolean;
}) {
  const { status } = useAuth();
  const location = useLocation();

  if (report.status !== 'ACTIVE') return null;

  const title =
    report.reportType === 'LOST' ? 'Contact the owner' : 'Contact the finder';

  let content;
  if (status !== 'authenticated') {
    content = (
      <p>
        <Link
          to={PATHS.login}
          state={{ from: location }}
          className="pet-details__contact-link"
        >
          Sign in
        </Link>{' '}
        to view contact info.
      </p>
    );
  } else if (report.contactInfo) {
    content = (
      <>
        <p className="pet-details__contact">{report.contactInfo}</p>
        {isOwner && (
          <p className="pet-details__hint">Visible to signed-in users.</p>
        )}
      </>
    );
  } else {
    content = (
      <p>
        {isOwner
          ? "You didn't add contact info."
          : "The reporter didn't leave contact info."}
      </p>
    );
  }

  return (
    <section className="pet-details__card pet-details__full-width">
      <h2>{title}</h2>
      {content}
    </section>
  );
}

function ReportContent({
  report,
  isOwner,
}: {
  report: PublicReport;
  isOwner: boolean;
}) {
  const isLost = report.reportType === 'LOST';
  const isReunited = report.status === 'REUNITED';
  const statusTone = isReunited
    ? 'reunited'
    : report.status === 'CLOSED'
      ? 'closed'
      : isLost
        ? 'lost'
        : 'found';

  const routeLocation = useLocation();
  const navigate = useNavigate();
  const { state } = routeLocation;

  const [successMessage] = useState<string | null>(() =>
    typeof state?.successMessage === 'string' ? state.successMessage : null,
  );

  useEffect(() => {
    if (typeof state?.successMessage !== 'string') return;

    const nextState = { ...state };
    delete nextState.successMessage;

    navigate(
      `${routeLocation.pathname}${routeLocation.search}${routeLocation.hash}`,
      { replace: true, state: nextState },
    );
  }, [
    state,
    navigate,
    routeLocation.pathname,
    routeLocation.search,
    routeLocation.hash,
  ]);
  // Remember the directory filters and page when returning
  const directoryPath = isReunited
    ? PATHS.reunitedPets
    : isLost
      ? PATHS.lostPets
      : PATHS.foundPets;
  const sourcePages = [
    { path: PATHS.home, label: 'Home' },
    { path: PATHS.profile, label: 'My Reports' },
    { path: PATHS.lostPets, label: 'Lost Pets' },
    { path: PATHS.foundPets, label: 'Found Pets' },
    { path: PATHS.reunitedPets, label: 'Reunited Pets' },
  ];

  const fromDirectory = state?.fromDirectory;

  const sourcePage =
    typeof fromDirectory === 'string'
      ? sourcePages.find(
          ({ path }) =>
            fromDirectory === path ||
            fromDirectory.startsWith(`${path}?`) ||
            fromDirectory.startsWith(`${path}#`),
        )
      : undefined;

  const backToDirectory =
    sourcePage && typeof fromDirectory === 'string'
      ? fromDirectory
      : directoryPath;

  const backLabel =
    sourcePage?.label ??
    (isReunited ? 'Reunited Pets' : isLost ? 'Lost Pets' : 'Found Pets');

  const petName = reportTitle(report);

  const location = report.location
    ? `${report.location.city}, ${report.location.state} ${report.location.zipCode}`
    : 'Not provided';

  return (
    <article className="pet-details-page">
      {successMessage && <p role="status">{successMessage}</p>}
      <Link to={backToDirectory} className="pet-details__back">
        ← Back to {backLabel}
      </Link>

      <header className="pet-details__header">
        <div className="pet-details__title-group">
          <div className="pet-details__eyebrow-row">
            <p className="pet-details__eyebrow">
              {isLost ? 'Lost Pet Report' : 'Found Pet Report'}
            </p>
            <span className="pet-details__id">ID: #{report.petReportId}</span>
          </div>
          <h1>{petName}</h1>
        </div>

        <div className="pet-details__header-actions">
          <span
            className="pet-details__status"
            data-status={report.status}
            data-tone={statusTone}
          >
            {report.status === 'ACTIVE' && 'Active'}
            {report.status === 'REUNITED' && 'Reunited'}
            {report.status === 'CLOSED' && 'Closed'}
          </span>

          {isOwner && (
            <Link
              to={PATHS.editReport(String(report.petReportId))}
              className="pet-details__edit"
            >
              <Icon name="edit" />
              Edit report
            </Link>
          )}
        </div>
      </header>

      <div className="pet-details__layout">
        <section className="pet-details__card">
          <h2>Photos</h2>

          {report.photos.length === 0 ? (
            <div className="pet-details__photo-placeholder">
              <Icon name="pets" />
              <span>No photos available</span>
            </div>
          ) : (
            <div className="pet-details__photos">
              {report.photos.map((photo, index) => (
                <img
                  key={photo.petPhotoId}
                  src={photo.imageUrl}
                  alt={`Photo ${index + 1} of ${petName}`}
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </section>

        <section className="pet-details__card">
          <h2>Pet Information</h2>

          <dl className="pet-details__facts">
            <div>
              <dt>Pet Type</dt>
              <dd>{PET_TYPE[report.petType]}</dd>
            </div>
            <div>
              <dt>Breed</dt>
              <dd>{report.breed || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Color</dt>
              <dd>{report.color}</dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>{SIZE[report.size]}</dd>
            </div>
            <div>
              <dt>Gender</dt>
              <dd>{GENDER[report.gender] ?? 'Unknown'}</dd>
            </div>
            <div>
              <dt>{isLost ? 'Date Lost' : 'Date Found'}</dt>
              <dd>{formatEventDate(report.eventDate)}</dd>
            </div>
            <div className="pet-details__full-width">
              <dt>Location</dt>
              <dd>{location}</dd>
            </div>
            <div className="pet-details__full-width">
              <dt>Distinctive Features</dt>
              <dd>{report.distinctiveFeatures || 'Not provided'}</dd>
            </div>
          </dl>
        </section>
        <ContactSection report={report} isOwner={isOwner} />
      </div>
    </article>
  );
}

function ReportLoader({ id }: { id: string }) {
  const { status, user } = useAuth();

  const query = useQuery({
    queryKey: ['report-details', id, status, user?.id ?? null],
    enabled: status !== 'loading',
    queryFn: () => getReportDetailsForViewer(id, status === 'authenticated'),
  });

  return (
    <QueryView query={query} loading="Loading pet report...">
      {({ report, isOwner }) => (
        <ReportContent report={report} isOwner={isOwner} />
      )}
    </QueryView>
  );
}

export function PetDetailsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <p role="alert" className="pet-details-page">
        Invalid report link.
      </p>
    );
  }

  if (!/^[1-9]\d*$/.test(id)) {
    return (
      <p role="alert" className="pet-details-page">
        Invalid report link.
      </p>
    );
  }

  return <ReportLoader key={id} id={id} />;
}

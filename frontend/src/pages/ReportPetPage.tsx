import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { PATHS } from '../app/paths';
import { Icon } from '../components/Icon';
import {
  ReportForm,
  type ReportFormValues,
} from '../features/reports/components/ReportForm';
import { createReport, describeReportError } from '../services/reportApi';
import type { CreateReportInput, ReportType } from '../types/reports';
import { textStyles } from '../styles/theme';
import './ReportPetPage.css';

interface CreateReportContentProps {
  reportType: ReportType;
}

function CreateReportContent({ reportType }: CreateReportContentProps) {
  const navigate = useNavigate();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const handleCreate = async (values: ReportFormValues, photos: File[]) => {
    const payload: CreateReportInput = {
      reportType,
      petType: values.petType,
      petName: values.petName.trim() || undefined,
      breed: values.breed?.trim() || undefined,
      color: values.color.trim(),
      size: values.size,
      gender: values.gender,
      distinctiveFeatures: values.distinctiveFeatures?.trim() || undefined,
      eventDate: new Date(`${values.eventDate}T00:00:00Z`).toISOString(),
      contactInfo: values.contactInfo?.trim() || undefined,
      ...(values.zipCode.trim() || values.city.trim() || values.state.trim()
        ? {
            location: {
              zipCode: values.zipCode.trim(),
              city: values.city.trim(),
              state: values.state.trim().toUpperCase(),
            },
          }
        : {}),
    };

    setSubmissionError(null);

    try {
      const createdReport = await createReport(payload, { photos });

      navigate(PATHS.petDetails(String(createdReport.petReportId)), {
        replace: true,
        state: {
          successMessage: 'Your pet report was submitted successfully!',
        },
      });
    } catch (error) {
      console.error('Report submission error:', error);
      setSubmissionError(describeReportError(error));
    }
  };

  return (
    <div className="report-pet-page">
      <section
        className="report-pet-page__card"
        data-report-type={reportType}
      >
        <div
          className="report-type-toggle"
          role="group"
          aria-label="Report type"
        >
          <Link
            to={PATHS.reportLost}
            className={`report-type-toggle__btn report-type-toggle__btn--lost${
              reportType === 'LOST' ? ' is-active' : ''
            }`}
            aria-current={reportType === 'LOST' ? 'page' : undefined}
          >
            <Icon name="add_alert" />
            Lost Pet
          </Link>
          <Link
            to={PATHS.reportFound}
            className={`report-type-toggle__btn report-type-toggle__btn--found${
              reportType === 'FOUND' ? ' is-active' : ''
            }`}
            aria-current={reportType === 'FOUND' ? 'page' : undefined}
          >
            <Icon name="radar" />
            Found Pet
          </Link>
        </div>

        <h1 style={textStyles.pageTitle}>Report a Pet: {reportType}</h1>
        <ReportForm reportType={reportType} onSubmit={handleCreate} />
        {submissionError && <p role="alert">{submissionError}</p>}
      </section>
    </div>
  );
}

export function ReportPetPage() {
  const [params] = useSearchParams();

  const reportType: ReportType =
    params.get('type') === 'found' ? 'FOUND' : 'LOST';

  return <CreateReportContent key={reportType} reportType={reportType} />;
}

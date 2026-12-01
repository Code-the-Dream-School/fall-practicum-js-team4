import { Icon } from '../../../components/Icon';
import type { StatusCounts } from '../../../types/analytics';

interface StatusCountsCardsProps {
  counts: StatusCounts;
}

export function StatusCountsCards({ counts }: StatusCountsCardsProps) {
  return (
    <div className="analytics-cards-grid" role="region" aria-label="Status summaries">
      <article className="analytics-card analytics-card--lost">
        <header className="analytics-card__header">
          <h3 className="analytics-card__title">Active Lost</h3>
          <span className="analytics-card__icon" aria-hidden="true">
            <Icon name="warning" />
          </span>
        </header>
        <p className="analytics-card__value" data-testid="count-active-lost">
          {counts.activeLost.toLocaleString()}
        </p>
        <p className="analytics-card__description">Pets currently reported missing</p>
      </article>

      <article className="analytics-card analytics-card--found">
        <header className="analytics-card__header">
          <h3 className="analytics-card__title">Active Found</h3>
          <span className="analytics-card__icon" aria-hidden="true">
            <Icon name="search" />
          </span>
        </header>
        <p className="analytics-card__value" data-testid="count-active-found">
          {counts.activeFound.toLocaleString()}
        </p>
        <p className="analytics-card__description">Pets spotted or in safe foster</p>
      </article>

      <article className="analytics-card analytics-card--reunited">
        <header className="analytics-card__header">
          <h3 className="analytics-card__title">Reunited Safe</h3>
          <span className="analytics-card__icon" aria-hidden="true">
            <Icon name="task_alt" />
          </span>
        </header>
        <p className="analytics-card__value" data-testid="count-reunited">
          {counts.reunited.toLocaleString()}
        </p>
        <p className="analytics-card__description">Pets successfully returned home</p>
      </article>

      <article className="analytics-card analytics-card--closed">
        <header className="analytics-card__header">
          <h3 className="analytics-card__title">Closed Reports</h3>
          <span className="analytics-card__icon" aria-hidden="true">
            <Icon name="archive" />
          </span>
        </header>
        <p className="analytics-card__value" data-testid="count-closed">
          {counts.closed.toLocaleString()}
        </p>
        <p className="analytics-card__description">Resolved or withdrawn reports</p>
      </article>
    </div>
  );
}

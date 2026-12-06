import { Icon } from '../../../components/Icon';
import type { Last30Days } from '../../../types/analytics';

interface RecentActivityCardProps {
  last30Days: Last30Days;
}

export function RecentActivityCard({ last30Days }: RecentActivityCardProps) {
  return (
    <article className="analytics-panel" aria-labelledby="recent-activity-title">
      <header className="analytics-panel__header">
        <h3 id="recent-activity-title" className="analytics-panel__title">
          <Icon name="history" />
          Last 30 Days Trends
        </h3>
      </header>

      <div className="recent-metrics-grid">
        <div className="recent-metric-item">
          <div className="recent-metric-value" data-testid="recent-new-lost">
            {last30Days.newLost.toLocaleString()}
          </div>
          <div className="recent-metric-label">New Lost</div>
        </div>

        <div className="recent-metric-item">
          <div className="recent-metric-value" data-testid="recent-new-found">
            {last30Days.newFound.toLocaleString()}
          </div>
          <div className="recent-metric-label">New Found</div>
        </div>

        <div className="recent-metric-item">
          <div className="recent-metric-value recent-metric-value--reunited" data-testid="recent-reunited">
            {last30Days.reunited.toLocaleString()}
          </div>
          <div className="recent-metric-label">Reunited</div>
        </div>

        <div className="recent-metric-item">
          <div className="recent-metric-value recent-metric-value--closed" data-testid="recent-closed">
            {last30Days.closed.toLocaleString()}
          </div>
          <div className="recent-metric-label">Closed</div>
        </div>
      </div>
    </article>
  );
}

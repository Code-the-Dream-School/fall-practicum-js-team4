import { Icon } from '../../../components/Icon';
import type { ReunionRate } from '../../../types/analytics';

interface ReunionRateCardProps {
  reunionRate: ReunionRate;
}

export function ReunionRateCard({ reunionRate }: ReunionRateCardProps) {
  const { reunited, resolved, rate } = reunionRate;
  const hasValidRate = rate !== null && Number.isFinite(rate);
  const percentage = hasValidRate ? Math.round(rate * 1000) / 10 : null;

  return (
    <article className="analytics-panel" aria-labelledby="reunion-rate-title">
      <header className="analytics-panel__header">
        <h3 id="reunion-rate-title" className="analytics-panel__title">
          <Icon name="verified" />
          Reunion Success Rate
        </h3>
      </header>

      <div className="reunion-rate-container">
        {hasValidRate && percentage !== null ? (
          <div className="reunion-rate-display">
            <span className="reunion-rate-percentage" data-testid="reunion-rate-value">
              {percentage}%
            </span>
            <div
              className="reunion-progress-bar"
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reunion success rate progress"
            >
              <div
                className="reunion-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
              />
            </div>
            <p className="reunion-rate-caption">
              <strong>{reunited}</strong> of <strong>{resolved}</strong> resolved reports safely reunited
            </p>
          </div>
        ) : (
          <div className="reunion-rate-display">
            <span className="reunion-rate-nodata" data-testid="reunion-rate-fallback">
              Not enough data yet
            </span>
            <p className="reunion-rate-caption">
              Rate will be calculated once completed reports are recorded.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

import { Icon } from '../../../components/Icon';
import type { StatusCounts } from '../../../types/analytics';

interface StatusCountsBarChartProps {
  counts: StatusCounts;
}

export function StatusCountsBarChart({ counts }: StatusCountsBarChartProps) {
  const categories = [
    {
      key: 'activeLost',
      label: 'Active Lost',
      count: counts.activeLost,
      dotColor: 'var(--color-primary)',
      fillClass: 'bar-chart__fill--lost',
    },
    {
      key: 'activeFound',
      label: 'Active Found',
      count: counts.activeFound,
      dotColor: 'var(--color-secondary)',
      fillClass: 'bar-chart__fill--found',
    },
    {
      key: 'reunited',
      label: 'Reunited Safe',
      count: counts.reunited,
      dotColor: 'var(--color-success)',
      fillClass: 'bar-chart__fill--reunited',
    },
    {
      key: 'closed',
      label: 'Closed',
      count: counts.closed,
      dotColor: 'var(--color-on-surface-variant)',
      fillClass: 'bar-chart__fill--closed',
    },
  ] as const;

  const maxCount = Math.max(
    1,
    counts.activeLost,
    counts.activeFound,
    counts.reunited,
    counts.closed,
  );

  return (
    <article className="analytics-panel" aria-labelledby="status-chart-title">
      <header className="analytics-panel__header">
        <h3 id="status-chart-title" className="analytics-panel__title">
          <Icon name="bar_chart" />
          Report Status Distribution
        </h3>
      </header>

      <div className="bar-chart" role="list" aria-label="Status distribution bars">
        {categories.map((cat) => {
          const percentage = (cat.count / maxCount) * 100;

          return (
            <div key={cat.key} className="bar-chart__item" role="listitem">
              <div className="bar-chart__meta">
                <span className="bar-chart__label">
                  <span
                    className="bar-chart__dot"
                    style={{ backgroundColor: cat.dotColor }}
                    aria-hidden="true"
                  />
                  {cat.label}
                </span>
                <span
                  className="bar-chart__count"
                  data-testid={`bar-count-${cat.key}`}
                >
                  {cat.count.toLocaleString()}
                </span>
              </div>

              <div
                className="bar-chart__track"
                role="meter"
                aria-label={cat.label}
                aria-valuenow={cat.count}
                aria-valuemin={0}
                aria-valuemax={maxCount}
              >
                <div
                  className={`bar-chart__fill ${cat.fillClass}`}
                  style={{ width: `${Math.max(cat.count > 0 ? 3 : 0, percentage)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

import { QueryView } from '../components/QueryView';
import {
  useAnalytics,
  StatusCountsCards,
  ReunionRateCard,
  StatusCountsBarChart,
  RecentActivityCard,
  PetTypeBreakdown,
} from '../features/analytics';
import { textStyles } from '../styles/theme';
import '../features/analytics/components/AnalyticsDashboard.css';

export function AnalyticsPage() {
  const query = useAnalytics();

  return (
    <section className="analytics-dashboard" aria-label="Analytics dashboard">
      <header className="analytics-header">
        <p className="analytics-header__eyebrow">
          <span className="analytics-header__dot" aria-hidden="true" />
          Live Community Analytics
        </p>
        <h1 style={textStyles.pageTitle}>Analytics Dashboard</h1>
        <p className="analytics-header__subtitle">
          Real-time metrics and reunion insights for reported pets in our community.
        </p>
      </header>

      <QueryView query={query} loading="Loading analytics dashboard...">
        {({ counts, reunionRate, byPetType, last30Days, generatedAt }) => (
          <div className="analytics-content" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Top Row: 4 Status Metric Summary Cards */}
            <StatusCountsCards counts={counts} />

            {/* Middle Grid: Reunion Rate + Status Counts Bar Chart */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 20,
              }}
            >
              <ReunionRateCard reunionRate={reunionRate} />
              <StatusCountsBarChart counts={counts} />
            </div>

            {/* Bottom Grid: 30-Day Activity Trends + Species Breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 20,
              }}
            >
              <RecentActivityCard last30Days={last30Days} />
              <PetTypeBreakdown byPetType={byPetType} />
            </div>

            {generatedAt && (
              <footer style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
                <span className="analytics-timestamp">
                  Updated: {new Date(generatedAt).toLocaleString()}
                </span>
              </footer>
            )}
          </div>
        )}
      </QueryView>
    </section>
  );
}

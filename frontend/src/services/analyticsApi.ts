import { apiRequest } from './api';
import type { AnalyticsData } from '../types/analytics';

/**
 * Fetches public analytics totals: status counts, reunion rate, pet types, and last 30 days.
 */
export async function getAnalytics(): Promise<AnalyticsData> {
  return apiRequest<AnalyticsData>('/api/analytics');
}

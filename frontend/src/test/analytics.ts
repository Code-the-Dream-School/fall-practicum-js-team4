import type { AnalyticsData } from '../types/analytics';

export const mockAnalyticsData: AnalyticsData = {
  counts: {
    activeLost: 18,
    activeFound: 4,
    reunited: 12,
    closed: 2,
  },
  reunionRate: {
    reunited: 12,
    resolved: 14,
    rate: 0.8571,
  },
  byPetType: {
    DOG: { activeLost: 10, activeFound: 2, reunited: 8, closed: 1 },
    CAT: { activeLost: 7, activeFound: 2, reunited: 4, closed: 1 },
    BIRD: { activeLost: 1, activeFound: 0, reunited: 0, closed: 0 },
    OTHER: { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 },
  },
  last30Days: {
    since: '2026-10-29T12:00:00.000Z',
    newLost: 9,
    newFound: 2,
    reunited: 5,
    closed: 1,
  },
  generatedAt: '2026-11-28T12:00:00.000Z',
};

export const mockEmptyAnalyticsData: AnalyticsData = {
  counts: {
    activeLost: 0,
    activeFound: 0,
    reunited: 0,
    closed: 0,
  },
  reunionRate: {
    reunited: 0,
    resolved: 0,
    rate: null,
  },
  byPetType: {
    DOG: { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 },
    CAT: { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 },
    BIRD: { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 },
    OTHER: { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 },
  },
  last30Days: {
    since: '2026-10-29T12:00:00.000Z',
    newLost: 0,
    newFound: 0,
    reunited: 0,
    closed: 0,
  },
  generatedAt: '2026-11-28T12:00:00.000Z',
};

import type { PetType } from './reports';

export interface StatusCounts {
  activeLost: number;
  activeFound: number;
  reunited: number;
  closed: number;
}

export interface ReunionRate {
  reunited: number;
  resolved: number;
  rate: number | null;
}

export interface Last30Days {
  since: string;
  newLost: number;
  newFound: number;
  reunited: number;
  closed: number;
}

export interface AnalyticsData {
  counts: StatusCounts;
  reunionRate: ReunionRate;
  byPetType: Record<PetType, StatusCounts>;
  last30Days: Last30Days;
  generatedAt: string;
}

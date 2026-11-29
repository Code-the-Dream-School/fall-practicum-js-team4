import { PetType } from "@prisma/client";
import prisma from "../config/prisma";

// Public totals for the analytics page. Counts only: no report, user or
// location details, so anyone may see them.

export const RECENT_DAYS = 30;
// From the schema's enum, so a pet type added there is counted here too
// (a hand-written list would miss it and the endpoint would crash)
const PET_TYPES = Object.values(PetType);

export interface StatusCounts {
  activeLost: number;
  activeFound: number;
  // Both lost and found reports can be reunited or closed
  reunited: number;
  closed: number;
}

export interface Analytics {
  counts: StatusCounts;
  // Of the reports that ended, the share that ended in a reunion. Active
  // reports aren't counted: they haven't ended either way yet.
  reunionRate: {
    reunited: number;
    // reunited + closed
    resolved: number;
    // reunited / resolved, 0–1 rounded to 4 decimals; null until a report has ended
    rate: number | null;
  };
  byPetType: Record<PetType, StatusCounts>;
  last30Days: {
    since: Date;
    newLost: number;
    newFound: number;
    reunited: number;
    closed: number;
  };
  generatedAt: Date;
}

const emptyCounts = (): StatusCounts => ({ activeLost: 0, activeFound: 0, reunited: 0, closed: 0 });

// Which counter a report adds to
const counterFor = (reportType: string, status: string): keyof StatusCounts => {
  if (status === "REUNITED") return "reunited";
  if (status === "CLOSED") return "closed";
  return reportType === "LOST" ? "activeLost" : "activeFound";
};

export const getAnalytics = async (now = new Date()): Promise<Analytics> => {
  const since = new Date(now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000);

  const [byGroup, created, resolved] = await Promise.all([
    // Every report, counted per type, status and pet type in the database
    prisma.petReport.groupBy({
      by: ["reportType", "status", "petType"],
      _count: { _all: true },
    }),
    prisma.petReport.groupBy({
      by: ["reportType"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    // resolvedAt, not updatedAt: editing an old reunited report isn't a new reunion
    prisma.petReport.groupBy({
      by: ["status"],
      where: { resolvedAt: { gte: since }, status: { in: ["REUNITED", "CLOSED"] } },
      _count: { _all: true },
    }),
  ]);

  const counts = emptyCounts();
  const byPetType = Object.fromEntries(PET_TYPES.map((type) => [type, emptyCounts()])) as Record<
    PetType,
    StatusCounts
  >;
  for (const { reportType, status, petType, _count } of byGroup) {
    const counter = counterFor(reportType, status);
    counts[counter] += _count._all;
    byPetType[petType][counter] += _count._all;
  }

  const createdOf = (type: string) => created.find((g) => g.reportType === type)?._count._all ?? 0;
  const resolvedOf = (status: string) =>
    resolved.find((g) => g.status === status)?._count._all ?? 0;

  const resolvedTotal = counts.reunited + counts.closed;
  return {
    counts,
    reunionRate: {
      reunited: counts.reunited,
      resolved: resolvedTotal,
      rate: resolvedTotal === 0 ? null : Math.round((counts.reunited / resolvedTotal) * 1e4) / 1e4,
    },
    byPetType,
    last30Days: {
      since,
      newLost: createdOf("LOST"),
      newFound: createdOf("FOUND"),
      reunited: resolvedOf("REUNITED"),
      closed: resolvedOf("CLOSED"),
    },
    generatedAt: now,
  };
};

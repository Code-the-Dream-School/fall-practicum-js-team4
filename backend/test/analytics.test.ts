import request from "supertest";
import { PetType } from "@prisma/client";
import app from "../src/app";
import { CACHE_MS, clearAnalyticsCache } from "../src/services/analytics.service";
import type { FakePrisma, FakeReport } from "./helpers/fakePrisma";

process.env.JWT_SECRET = "test-secret";

// In-memory database (see test/helpers/fakePrisma.ts)
jest.mock("../src/config/prisma", () =>
  jest
    .requireActual<typeof import("./helpers/fakePrisma")>("./helpers/fakePrisma")
    .createFakePrisma(),
);
const prisma = jest.requireMock<FakePrisma>("../src/config/prisma");

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

let nextId = 1;
// Adds a report straight to the in-memory database
const addReport = (fields: Partial<FakeReport>) => {
  prisma._reports.push({
    petReportId: nextId++,
    userId: "someone",
    reportType: "LOST",
    status: "ACTIVE",
    petType: "DOG",
    createdAt: daysAgo(100),
    updatedAt: daysAgo(100),
    resolvedAt: null,
    ...fields,
  });
};

const getAnalytics = () => request(app).get("/api/analytics");

const zeros = { activeLost: 0, activeFound: 0, reunited: 0, closed: 0 };

beforeEach(() => {
  prisma._users.length = 0;
  prisma._reports.length = 0;
  jest.clearAllMocks();
  // Each test starts without the minute-long server cache
  clearAnalyticsCache();
});

describe("GET /api/analytics", () => {
  it("returns zeros and a null rate when there are no reports", async () => {
    const res = await getAnalytics();

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        counts: zeros,
        reunionRate: { reunited: 0, resolved: 0, rate: null },
        byPetType: { DOG: zeros, CAT: zeros, BIRD: zeros, OTHER: zeros },
        last30Days: {
          since: expect.any(String),
          newLost: 0,
          newFound: 0,
          reunited: 0,
          closed: 0,
        },
        generatedAt: expect.any(String),
      },
    });
  });

  it("is public, and lets browsers cache it for a minute", async () => {
    const res = await getAnalytics();

    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("public, max-age=60");
  });

  it("counts active reports by type, and reunited and closed reports of both types", async () => {
    addReport({ reportType: "LOST" });
    addReport({ reportType: "LOST" });
    addReport({ reportType: "FOUND" });
    addReport({ reportType: "LOST", status: "REUNITED" });
    addReport({ reportType: "FOUND", status: "REUNITED" });
    addReport({ reportType: "FOUND", status: "CLOSED" });

    const { counts } = (await getAnalytics()).body.data;

    expect(counts).toEqual({ activeLost: 2, activeFound: 1, reunited: 2, closed: 1 });
  });

  it("calculates the reunion rate from finished reports only", async () => {
    addReport({ status: "REUNITED" });
    addReport({ status: "REUNITED" });
    addReport({ status: "CLOSED" });
    // Still open: neither a success nor a failure yet
    addReport({ status: "ACTIVE" });
    addReport({ status: "ACTIVE" });

    const { reunionRate } = (await getAnalytics()).body.data;

    // 2 / 3, rounded to 4 decimals
    expect(reunionRate).toEqual({ reunited: 2, resolved: 3, rate: 0.6667 });
  });

  it("gives a rate of 1 when every finished report was reunited", async () => {
    addReport({ status: "REUNITED" });
    addReport({ status: "ACTIVE" });

    const { reunionRate } = (await getAnalytics()).body.data;

    expect(reunionRate).toEqual({ reunited: 1, resolved: 1, rate: 1 });
  });

  it("lists exactly the pet types in the schema, and counts every one of them", async () => {
    for (const petType of Object.values(PetType)) addReport({ petType });

    const { byPetType } = (await getAnalytics()).body.data;

    expect(Object.keys(byPetType).sort()).toEqual(Object.values(PetType).sort());
    for (const petType of Object.values(PetType)) {
      expect(byPetType[petType]).toEqual({ ...zeros, activeLost: 1 });
    }
  });

  it("breaks the counts down by pet type, listing every type", async () => {
    addReport({ petType: "DOG", reportType: "LOST" });
    addReport({ petType: "DOG", status: "REUNITED" });
    addReport({ petType: "CAT", reportType: "FOUND" });
    addReport({ petType: "BIRD", status: "CLOSED" });

    const { byPetType } = (await getAnalytics()).body.data;

    expect(byPetType).toEqual({
      DOG: { ...zeros, activeLost: 1, reunited: 1 },
      CAT: { ...zeros, activeFound: 1 },
      BIRD: { ...zeros, closed: 1 },
      OTHER: zeros,
    });
  });

  describe("last 30 days", () => {
    it("counts reports created in the last 30 days, by type", async () => {
      addReport({ reportType: "LOST", createdAt: daysAgo(1) });
      addReport({ reportType: "LOST", createdAt: daysAgo(29) });
      addReport({ reportType: "FOUND", createdAt: daysAgo(10) });
      // Too old, and reports that resolved since still count as new
      addReport({ reportType: "LOST", createdAt: daysAgo(31) });
      addReport({ reportType: "FOUND", createdAt: daysAgo(2), status: "REUNITED" });

      const { last30Days } = (await getAnalytics()).body.data;

      expect(last30Days).toEqual(
        expect.objectContaining({ newLost: 2, newFound: 2, reunited: 0, closed: 0 }),
      );
    });

    it("counts reunions and closures by when they happened, not by the last edit", async () => {
      addReport({ status: "REUNITED", resolvedAt: daysAgo(3), updatedAt: daysAgo(3) });
      addReport({ status: "CLOSED", resolvedAt: daysAgo(20), updatedAt: daysAgo(20) });
      // Reunited long ago, edited yesterday: not a new reunion
      addReport({ status: "REUNITED", resolvedAt: daysAgo(60), updatedAt: daysAgo(1) });
      // Reopened: an old resolvedAt would be cleared, so it isn't counted
      addReport({ status: "ACTIVE", resolvedAt: null, updatedAt: daysAgo(1) });

      const { last30Days } = (await getAnalytics()).body.data;

      expect(last30Days).toEqual(expect.objectContaining({ reunited: 1, closed: 1 }));
    });

    it("reports the start of the 30-day window", async () => {
      const before = Date.now();

      const { last30Days, generatedAt } = (await getAnalytics()).body.data;

      const since = new Date(last30Days.since).getTime();
      expect(new Date(generatedAt).getTime() - since).toBe(30 * DAY);
      expect(since).toBeGreaterThanOrEqual(before - 30 * DAY);
    });
  });

  describe("server cache", () => {
    // Moves the clock the cache reads
    let clock: jest.SpyInstance<number, []>;
    const realNow = Date.now();
    beforeEach(() => {
      clock = jest.spyOn(Date, "now").mockReturnValue(realNow);
    });
    afterEach(() => clock.mockRestore());

    it("serves the same result for a minute, then counts again", async () => {
      addReport({});
      const first = (await getAnalytics()).body.data;

      addReport({});
      clock.mockReturnValue(realNow + CACHE_MS - 1);
      const cachedResult = (await getAnalytics()).body.data;
      clock.mockReturnValue(realNow + CACHE_MS);
      const fresh = (await getAnalytics()).body.data;

      expect(cachedResult).toEqual(first);
      expect(cachedResult.counts.activeLost).toBe(1);
      expect(fresh.counts.activeLost).toBe(2);
      expect(fresh.generatedAt).not.toBe(first.generatedAt);
    });

    it("runs one set of queries for requests that arrive together", async () => {
      await Promise.all([getAnalytics(), getAnalytics(), getAnalytics()]);

      // 3 groupBy queries for one count, not 9
      expect(prisma.petReport.groupBy).toHaveBeenCalledTimes(3);
    });

    it("doesn't keep a failure: the next request counts again", async () => {
      const error = jest.spyOn(console, "error").mockImplementation(() => {});
      prisma.petReport.groupBy.mockRejectedValueOnce(new Error("database down"));

      const failed = await getAnalytics();
      const retried = await getAnalytics();

      expect(failed.status).toBe(500);
      expect(retried.status).toBe(200);
      error.mockRestore();
    });

    it("lets a browser revalidate with its ETag (304) while the result is cached", async () => {
      const first = await getAnalytics();
      // Within the minute, a new report doesn't change the cached body
      addReport({});

      const again = await getAnalytics().set("If-None-Match", first.headers.etag);

      expect(first.headers.etag).toBeDefined();
      expect(again.status).toBe(304);
    });
  });

  it("returns only totals, no report or user details", async () => {
    addReport({ petName: "Buddy", userId: "owner-1", contactInfo: "555-0100" });

    const res = await getAnalytics();

    expect(Object.keys(res.body.data).sort()).toEqual(
      ["byPetType", "counts", "generatedAt", "last30Days", "reunionRate"].sort(),
    );
    expect(JSON.stringify(res.body)).not.toMatch(/Buddy|owner-1|555-0100/);
  });
});

describe("resolvedAt is kept up to date by the report endpoints", () => {
  const signedInWithReport = async () => {
    const agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({ name: "Alex Smith", email: "alex@example.com", password: "password123!" });
    const created = await agent.post("/api/reports").send({
      reportType: "LOST",
      petType: "DOG",
      petName: "Buddy",
      color: "Golden",
      size: "LARGE",
      gender: "MALE",
      eventDate: "2026-10-20T10:00:00.000Z",
    });
    const id = created.body.data.petReportId as number;
    const stored = () => prisma._reports.find((r) => r.petReportId === id)!;
    return { agent, id, stored };
  };

  it("starts empty, is set when the report is reunited, and counts as a recent reunion", async () => {
    const { agent, id, stored } = await signedInWithReport();
    expect(stored().resolvedAt ?? null).toBeNull();

    const before = Date.now();
    await agent.patch(`/api/reports/${id}`).send({ status: "REUNITED" });

    expect((stored().resolvedAt as Date).getTime()).toBeGreaterThanOrEqual(before);
    const { last30Days, counts } = (await getAnalytics()).body.data;
    expect(counts).toEqual({ ...zeros, reunited: 1 });
    expect(last30Days).toEqual(expect.objectContaining({ newLost: 1, reunited: 1, closed: 0 }));
  });

  it("is set when the report is closed", async () => {
    const { agent, id, stored } = await signedInWithReport();

    await agent.patch(`/api/reports/${id}/close`).send({});

    expect(stored().resolvedAt).toBeInstanceOf(Date);
    const { last30Days } = (await getAnalytics()).body.data;
    expect(last30Days).toEqual(expect.objectContaining({ reunited: 0, closed: 1 }));
  });

  it("is cleared when a reunited report goes back to active", async () => {
    const { agent, id, stored } = await signedInWithReport();
    await agent.patch(`/api/reports/${id}`).send({ status: "REUNITED" });

    await agent.patch(`/api/reports/${id}`).send({ status: "ACTIVE" });

    expect(stored().resolvedAt).toBeNull();
  });

  it("doesn't change when a reunited report is edited or marked reunited again", async () => {
    const { agent, id, stored } = await signedInWithReport();
    await agent.patch(`/api/reports/${id}`).send({ status: "REUNITED" });
    const reunitedAt = stored().resolvedAt;

    await agent.patch(`/api/reports/${id}`).send({ petName: "Buddy Jr." });
    await agent.patch(`/api/reports/${id}`).send({ status: "REUNITED" });

    expect(stored().resolvedAt).toBe(reunitedAt);
  });
});

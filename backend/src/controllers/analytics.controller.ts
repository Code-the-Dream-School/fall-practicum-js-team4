import type { Request, Response } from "express";
import { CACHE_MS, getCachedAnalytics } from "../services/analytics.service";

// Totals are public and the same for everyone. The server keeps them for a
// minute, and browsers and shared caches may too.
export const analytics = async (req: Request, res: Response) => {
  res.set("Cache-Control", `public, max-age=${CACHE_MS / 1000}`);
  res.json({ success: true, data: await getCachedAnalytics() });
};

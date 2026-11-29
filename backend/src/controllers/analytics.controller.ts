import type { Request, Response } from "express";
import { getAnalytics } from "../services/analytics.service";

// Totals are public and the same for everyone, so browsers and shared caches
// may keep them for a minute instead of recounting on every page view
export const analytics = async (req: Request, res: Response) => {
  res.set("Cache-Control", "public, max-age=60");
  res.json({ success: true, data: await getAnalytics() });
};

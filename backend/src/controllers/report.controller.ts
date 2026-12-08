import type { Request, Response } from "express";
import * as reportService from "../services/report.service";
import type {
  CloseReportInput,
  ListReportsQuery,
  MyReportsQuery,
  ReportIdParam,
} from "../validators/report.validators";

export const listReports = async (req: Request, res: Response) => {
  const data = await reportService.listReports(req.query as unknown as ListReportsQuery);
  res.json({
    success: true,
    data,
  });
};

export const getPublicReportById = async (req: Request, res: Response) => {
  const { id } = req.params as unknown as ReportIdParam;
  const report = await reportService.getPublicReportById(id, {
    includeContact: Boolean(req.user),
  });

  res.vary("Cookie");
  // With contact info the response is personal: never cache it in a browser or CDN
  if (req.user) res.set("Cache-Control", "private, no-store");

  res.json({
    success: true,
    data: report,
  });
};

// All routes below use requireAuth, so req.user is always set

export const createReport = async (req: Request, res: Response) => {
  // req.files: photos from multer ([] or undefined for JSON requests)
  const report = await reportService.createReport(
    req.user!.id,
    req.body,
    (req.files as Express.Multer.File[] | undefined) ?? [],
  );
  res.status(201).json({
    success: true,
    data: report,
  });
};

export const getMyReports = async (req: Request, res: Response) => {
  // validate(myReportsQuerySchema, "query") has already checked and cleaned it
  const reports = await reportService.getUserReports(req.user!.id, req.query as MyReportsQuery);
  // total counts the reports returned, so with a search it's the number of matches
  res.json({ success: true, data: { total: reports.length, reports } });
};

export const getReportById = async (req: Request, res: Response) => {
  const { id } = req.params as unknown as ReportIdParam;
  const report = await reportService.getReportById(req.user!.id, id);
  res.json({
    success: true,
    data: report,
  });
};

export const updateReport = async (req: Request, res: Response) => {
  const { id } = req.params as unknown as ReportIdParam;
  const report = await reportService.updateReport(
    req.user!.id,
    id,
    req.body,
    (req.files as Express.Multer.File[] | undefined) ?? [],
  );
  res.json({
    success: true,
    data: report,
  });
};

export const closeReport = async (req: Request, res: Response) => {
  const { id } = req.params as unknown as ReportIdParam;
  const report = await reportService.closeReport(req.user!.id, id, req.body as CloseReportInput);
  res.json({
    success: true,
    data: report,
  });
};

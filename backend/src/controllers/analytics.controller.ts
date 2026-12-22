import type { NextFunction, Request, Response } from 'express';
import type { ReportPeriod } from '../models/analytics.model';
import { AnalyticsService } from '../services/analytics.service';
import { HttpError } from '../utils/appError';
import {
  buildAnalyticsCsv,
  buildAnalyticsExcelXml,
  buildAnalyticsPdf,
} from '../utils/reportExport';

const VALID_PERIODS: ReportPeriod[] = ['daily', 'weekly', 'monthly', 'custom'];

function parsePeriod(raw: unknown): ReportPeriod {
  if (typeof raw === 'string' && VALID_PERIODS.includes(raw as ReportPeriod)) {
    return raw as ReportPeriod;
  }
  return 'daily';
}

export class AnalyticsController {
  constructor(private readonly service: AnalyticsService = new AnalyticsService()) {}

  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const period = parsePeriod(req.query.period);
      const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
      const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
      const summary = await this.service.getSummary(req.authUser!, period, startDate, endDate);
      res.status(200).json({ status: 'success', data: { summary } });
    } catch (error) {
      next(error);
    }
  };

  askAssistant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const question = typeof req.body?.question === 'string' ? req.body.question : '';
      const period = parsePeriod(req.body?.period);
      const startDate = typeof req.body?.startDate === 'string' ? req.body.startDate : undefined;
      const endDate = typeof req.body?.endDate === 'string' ? req.body.endDate : undefined;
      const insight = await this.service.askAssistant(
        req.authUser!,
        question,
        period,
        startDate,
        endDate
      );
      res.status(200).json({ status: 'success', data: { insight } });
    } catch (error) {
      next(error);
    }
  };

  exportReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const format = typeof req.query.format === 'string' ? req.query.format.toLowerCase() : 'csv';
      const period = parsePeriod(req.query.period);
      const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : undefined;
      const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : undefined;
      const summary = await this.service.getSummary(req.authUser!, period, startDate, endDate);

      if (format === 'pdf') {
        const pdfBuffer = buildAnalyticsPdf(summary);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="transitcore-${period}-report.pdf"`);
        res.status(200).send(pdfBuffer);
        return;
      }

      if (format === 'excel' || format === 'xls') {
        const xls = buildAnalyticsExcelXml(summary);
        res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="transitcore-${period}-report.xls"`);
        res.status(200).send(xls);
        return;
      }

      const csv = buildAnalyticsCsv(summary);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="transitcore-${period}-report.csv"`);
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  };

  recommendRecovery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const affectedVehicleId =
        typeof req.body?.affectedVehicleId === 'string' ? req.body.affectedVehicleId.trim() : '';
      const affectedPassengers = Number(req.body?.affectedPassengers ?? 0);
      if (!affectedVehicleId || Number.isNaN(affectedPassengers) || affectedPassengers < 0) {
        throw new HttpError(
          400,
          'VALIDATION_ERROR',
          'affectedVehicleId and non-negative affectedPassengers are required.'
        );
      }
      const recommendation = await this.service.recommendRecovery(
        req.authUser!,
        affectedVehicleId,
        affectedPassengers
      );
      res.status(200).json({ status: 'success', data: { recommendation } });
    } catch (error) {
      next(error);
    }
  };

  approveRecovery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const affectedVehicleId =
        typeof req.body?.affectedVehicleId === 'string' ? req.body.affectedVehicleId.trim() : '';
      const replacementVehicleId =
        typeof req.body?.replacementVehicleId === 'string' ? req.body.replacementVehicleId.trim() : '';
      const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : undefined;
      if (!affectedVehicleId || !replacementVehicleId) {
        throw new HttpError(
          400,
          'VALIDATION_ERROR',
          'affectedVehicleId and replacementVehicleId are required.'
        );
      }
      const result = await this.service.approveRecovery(
        req.authUser!,
        affectedVehicleId,
        replacementVehicleId,
        notes
      );
      res.status(201).json({ status: 'success', data: { approval: result } });
    } catch (error) {
      next(error);
    }
  };
}

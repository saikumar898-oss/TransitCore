import type { NextFunction, Request, Response } from 'express';
import { RouteTripService } from '../services/routeTrip.service';
import { GpsVerificationService } from '../services/gpsVerification.service';
import {
  validateCreateAssignmentBody,
  validateCreateRouteBody,
  validateCreateTripBody,
  validateUpdateRouteBody,
} from '../validators/routeTrip.validator';

export class RouteTripController {
  constructor(
    private readonly service: RouteTripService = new RouteTripService(),
    private readonly stopGps: (vehicleId: string, tripId: string) => Promise<void> =
      (vehicleId, tripId) => new GpsVerificationService().stopCompletedTrip(vehicleId, tripId)
  ) {}

  listRoutes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routes = await this.service.listRoutes();
      res.status(200).json({ status: 'success', data: { routes } });
    } catch (error) {
      next(error);
    }
  };

  createRoute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateCreateRouteBody(req.body);
      const route = await this.service.createRoute(input, req.authUser!);
      res.status(201).json({ status: 'success', data: { route } });
    } catch (error) {
      next(error);
    }
  };

  updateRoute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const updates = validateUpdateRouteBody(req.body);
      const route = await this.service.updateRoute(String(req.params.routeId), updates, req.authUser!);
      res.status(200).json({ status: 'success', data: { route } });
    } catch (error) {
      next(error);
    }
  };

  listAssignments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const assignments = await this.service.listAssignments(req.authUser!);
      res.status(200).json({ status: 'success', data: { assignments } });
    } catch (error) {
      next(error);
    }
  };

  createAssignment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateCreateAssignmentBody(req.body);
      const assignment = await this.service.createAssignment(input, req.authUser!);
      res.status(201).json({ status: 'success', data: { assignment } });
    } catch (error) {
      next(error);
    }
  };

  listTrips = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const trips = await this.service.listTrips(req.authUser!);
      res.status(200).json({ status: 'success', data: { trips } });
    } catch (error) {
      next(error);
    }
  };

  scheduleTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateCreateTripBody(req.body);
      const trip = await this.service.scheduleTrip(input, req.authUser!);
      res.status(201).json({ status: 'success', data: { trip } });
    } catch (error) {
      next(error);
    }
  };

  startTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const readinessConfirmed =
        typeof req.body?.readinessConfirmed === 'boolean' ? req.body.readinessConfirmed : undefined;
      const trip = await this.service.startTrip(String(req.params.tripId), readinessConfirmed, req.authUser!);
      res.status(200).json({ status: 'success', data: { trip } });
    } catch (error) {
      next(error);
    }
  };

  endTrip = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const trip = await this.service.endTrip(String(req.params.tripId), req.authUser!);
      await this.stopGps(trip.vehicleId, trip.tripId).catch(() => undefined);
      res.status(200).json({ status: 'success', data: { trip } });
    } catch (error) {
      next(error);
    }
  };

  updateTripProgress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const currentStopOrder = Number(req.body?.currentStopOrder ?? 1);
      const delayMinutes = Number(req.body?.delayMinutes ?? 0);
      const trip = await this.service.updateTripProgress(
        String(req.params.tripId),
        currentStopOrder,
        delayMinutes,
        req.authUser!
      );
      res.status(200).json({ status: 'success', data: { trip } });
    } catch (error) {
      next(error);
    }
  };
}

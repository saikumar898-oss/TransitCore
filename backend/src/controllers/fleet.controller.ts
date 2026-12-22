import { NextFunction, Request, Response } from 'express';
import { VEHICLE_STATUSES, type VehicleStatus } from '../models/fleet.model';
import { FleetService } from '../services/fleet.service';
import { ImportService } from '../services/import.service';
import { sendSuccess } from '../utils/apiResponse';
import { HttpError } from '../utils/appError';
import {
  validateCreateVehicleBody,
  validateImportPayload,
  validateUpdateVehicleBody,
} from '../validators/fleet.validator';

export class FleetController {
  private readonly fleetService: FleetService;
  private readonly importService: ImportService;

  constructor(
    fleetService: FleetService = new FleetService(),
    importService: ImportService = new ImportService()
  ) {
    this.fleetService = fleetService;
    this.importService = importService;
  }

  listVehicles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
      if (rawStatus && !VEHICLE_STATUSES.includes(rawStatus as VehicleStatus)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid vehicle status filter.');
      }
      const vehicles = await this.fleetService.listVehicles(rawStatus as VehicleStatus | undefined);
      sendSuccess(res, 200, { vehicles }, { count: vehicles.length });
    } catch (err) {
      next(err);
    }
  };

  createVehicle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateCreateVehicleBody(req.body);
      const actor = req.authUser!;
      const vehicle = await this.fleetService.createVehicle(input, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 201, { vehicle });
    } catch (err) {
      next(err);
    }
  };

  updateVehicle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vehicleId = String(req.params.vehicleId);
      const input = validateUpdateVehicleBody(req.body);
      const actor = req.authUser!;
      const vehicle = await this.fleetService.updateVehicle(vehicleId, input, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 200, { vehicle });
    } catch (err) {
      next(err);
    }
  };

  previewImport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { entityType, records } = validateImportPayload(req.body);
      const preview = await this.importService.previewImport(entityType, records);
      sendSuccess(res, 200, { preview });
    } catch (err) {
      next(err);
    }
  };

  commitImport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { entityType, records } = validateImportPayload(req.body);
      const actor = req.authUser!;
      const result = await this.importService.commitImport(entityType, records, {
        uid: actor.uid,
        role: actor.role,
      });
      sendSuccess(res, 201, { result });
    } catch (err) {
      next(err);
    }
  };
}

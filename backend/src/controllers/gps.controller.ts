import type { NextFunction, Request, Response } from 'express';
import type { GpsPingInput } from '../models/gps.model';
import { GpsVerificationService } from '../services/gpsVerification.service';
import { HttpError } from '../utils/appError';
import { getRealtimeDb } from '../config/firebase';

function parsePing(raw: unknown): GpsPingInput {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'GPS ping must be a JSON object.');
  }
  const b = raw as Record<string, unknown>;
  if (b.idempotencyKey !== undefined &&
      (typeof b.idempotencyKey !== 'string' || b.idempotencyKey.length > 256)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'idempotencyKey must be a string of at most 256 characters.');
  }
  for (const key of ['latitude', 'longitude', 'accuracyMeters']) {
    if (typeof b[key] !== 'number' || !Number.isFinite(b[key])) {
      throw new HttpError(400, 'VALIDATION_ERROR', `${key} must be a finite number.`);
    }
  }
  for (const key of ['vehicleId', 'tripId']) {
    if (typeof b[key] !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(b[key] as string)) {
      throw new HttpError(400, 'VALIDATION_ERROR', `Invalid ${key}.`);
    }
  }
  return {
    vehicleId: String(b.vehicleId ?? '').trim(),
    tripId: String(b.tripId ?? '').trim(),
    latitude: Number(b.latitude),
    longitude: Number(b.longitude),
    accuracyMeters: Number(b.accuracyMeters),
    speedKmh: b.speedKmh === null || b.speedKmh === undefined ? null : Number(b.speedKmh),
    headingDeg: b.headingDeg === null || b.headingDeg === undefined ? null : Number(b.headingDeg),
    capturedAt: String(b.capturedAt ?? ''),
    idempotencyKey: typeof b.idempotencyKey === 'string' ? b.idempotencyKey : undefined,
  };
}

export class GpsController {
  constructor(private readonly service: GpsVerificationService = new GpsVerificationService()) {}

  streamVehicle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const vehicleId = String(req.params.vehicleId);
    try {
      // Raw RTDB reads are denied. This authenticated gateway enforces current assignments.
      const initial = await this.service.getVehicleLocation(req.authUser!, vehicleId);
      res.setHeader('Content-Type', 'application/x-ndjson');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();
      res.write(`${JSON.stringify(initial)}\n`);
      let busy = false, closed = false;
      const emit = async () => {
        if (busy || closed) return;
        busy = true;
        try {
          const record = await this.service.getVehicleLocation(req.authUser!, vehicleId);
          if (!closed) res.write(`${JSON.stringify(record)}\n`);
        } catch {
          res.end();
        } finally { busy = false; }
      };
      const dbRef = getRealtimeDb()?.ref(`liveGps/${vehicleId}`);
      dbRef?.on('value', emit);
      // Re-evaluate freshness even when both devices stop transmitting.
      const heartbeat = setInterval(emit, 6000);
      // Reconnect authenticates again; never retain an expired session indefinitely.
      const expiry = setTimeout(() => res.end(), 25000);
      res.on('close', () => {
        closed = true;
        clearInterval(heartbeat);
        clearTimeout(expiry);
        dbRef?.off('value', emit);
      });
    } catch (error) { next(error); }
  };

  ingestPing = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ping = parsePing(req.body);
      const canonical = await this.service.ingestPing(req.authUser!, ping);
      res.status(200).json({ status: 'success', data: { location: canonical } });
    } catch (error) {
      next(error);
    }
  };

  syncOfflineBatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!Array.isArray(req.body?.pings) || req.body.pings.length > 100) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'pings must be an array of at most 100 records.');
      }
      const pings = req.body.pings.map(parsePing);
      const result = await this.service.syncOfflineBatch(req.authUser!, pings);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  stopTracking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vehicleId = String(req.body?.vehicleId ?? '').trim();
      const tripId = String(req.body?.tripId ?? '').trim();
      if (!vehicleId || !tripId) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'vehicleId and tripId are required.');
      }
      const canonical = await this.service.stopTracking(req.authUser!, vehicleId, tripId);
      res.status(200).json({ status: 'success', data: { location: canonical } });
    } catch (error) {
      next(error);
    }
  };

  getVehicleLocation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const location = await this.service.getVehicleLocation(
        req.authUser!,
        String(req.params.vehicleId)
      );
      res.status(200).json({ status: 'success', data: { location } });
    } catch (error) {
      next(error);
    }
  };

  listFleetLocations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const locations = await this.service.listFleetLocations(req.authUser!);
      res.status(200).json({ status: 'success', data: { locations } });
    } catch (error) {
      next(error);
    }
  };

  getTripHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const history = await this.service.getTripHistory(req.authUser!, String(req.params.tripId));
      res.status(200).json({ status: 'success', data: { history } });
    } catch (error) {
      next(error);
    }
  };
}

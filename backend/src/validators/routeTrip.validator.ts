import type {
  CreateAssignmentInput,
  CreateRouteInput,
  CreateTripInput,
  RouteStop,
  UpdateRouteInput,
} from '../models/routeTrip.model';
import { HttpError } from '../utils/appError';

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function validateStops(raw: unknown): RouteStop[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'stops must be a non-empty array.');
  }
  return raw.map((item, idx) => {
    if (!isObject(item) || typeof item.name !== 'string' || !item.name.trim()) {
      throw new HttpError(400, 'VALIDATION_ERROR', `Stop ${idx + 1} must include a valid name.`);
    }
    return {
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `stop-${idx + 1}`,
      name: item.name.trim(),
      order: typeof item.order === 'number' ? item.order : idx + 1,
      distanceKmFromStart: typeof item.distanceKmFromStart === 'number' ? item.distanceKmFromStart : 0,
      scheduledArrivalOffsetMin:
        typeof item.scheduledArrivalOffsetMin === 'number' ? item.scheduledArrivalOffsetMin : idx * 10,
      lat: typeof item.lat === 'number' ? item.lat : 18.56,
      lng: typeof item.lng === 'number' ? item.lng : 84.2,
    };
  });
}

export function validateCreateRouteBody(body: unknown): CreateRouteInput {
  if (!isObject(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
  }
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const corridor = typeof body.corridor === 'string' ? body.corridor.trim() : name;
  const origin = typeof body.origin === 'string' ? body.origin.trim() : '';
  const destination = typeof body.destination === 'string' ? body.destination.trim() : 'AITAM Campus';
  const distanceKm = Number(body.distanceKm);
  const estimatedDurationMin = Number(body.estimatedDurationMin);

  if (!code || !name || !origin || Number.isNaN(distanceKm) || Number.isNaN(estimatedDurationMin)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'code, name, origin, distanceKm, and estimatedDurationMin are required.'
    );
  }

  return {
    code,
    name,
    corridor,
    origin,
    destination,
    distanceKm,
    estimatedDurationMin,
    stops: validateStops(body.stops),
  };
}

export function validateUpdateRouteBody(body: unknown): UpdateRouteInput {
  if (!isObject(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
  }
  const updates: UpdateRouteInput = {};
  if (typeof body.name === 'string') updates.name = body.name.trim();
  if (typeof body.corridor === 'string') updates.corridor = body.corridor.trim();
  if (typeof body.origin === 'string') updates.origin = body.origin.trim();
  if (typeof body.destination === 'string') updates.destination = body.destination.trim();
  if (typeof body.distanceKm === 'number') updates.distanceKm = body.distanceKm;
  if (typeof body.estimatedDurationMin === 'number') updates.estimatedDurationMin = body.estimatedDurationMin;
  if (body.stops !== undefined) updates.stops = validateStops(body.stops);
  if (body.status === 'active' || body.status === 'inactive') updates.status = body.status;
  return updates;
}

export function validateCreateAssignmentBody(body: unknown): CreateAssignmentInput {
  if (!isObject(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
  }
  const vehicleId = typeof body.vehicleId === 'string' ? body.vehicleId.trim() : '';
  const routeId = typeof body.routeId === 'string' ? body.routeId.trim() : '';
  const driverUid = typeof body.driverUid === 'string' ? body.driverUid.trim() : '';
  const inchargeUid = typeof body.inchargeUid === 'string' ? body.inchargeUid.trim() : '';
  const effectiveDate = typeof body.effectiveDate === 'string' ? body.effectiveDate.trim() : '';
  const shift = body.shift === 'morning' || body.shift === 'evening' ? body.shift : null;

  if (!vehicleId || !routeId || !driverUid || !inchargeUid || !effectiveDate || !shift) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'vehicleId, routeId, driverUid, inchargeUid, effectiveDate, and shift (morning|evening) are required.'
    );
  }
  return { vehicleId, routeId, driverUid, inchargeUid, effectiveDate, shift };
}

export function validateCreateTripBody(body: unknown): CreateTripInput {
  if (!isObject(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
  }
  const assignmentId = typeof body.assignmentId === 'string' ? body.assignmentId.trim() : '';
  const serviceDate = typeof body.serviceDate === 'string' ? body.serviceDate.trim() : '';
  if (!assignmentId || !serviceDate) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'assignmentId and serviceDate are required.');
  }
  return {
    assignmentId,
    serviceDate,
    readinessConfirmed: typeof body.readinessConfirmed === 'boolean' ? body.readinessConfirmed : false,
  };
}

import {
  VEHICLE_STATUSES,
  type CreateVehicleInput,
  type ImportEntityType,
  type UpdateVehicleInput,
  type VehicleStatus,
} from '../models/fleet.model';
import { HttpError } from '../utils/appError';

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

export function validateCreateVehicleBody(body: unknown): CreateVehicleInput {
  const data = (body ?? {}) as Record<string, unknown>;
  const issues: { field: string; message: string }[] = [];

  if (!isNonEmptyString(data.busNumber)) {
    issues.push({ field: 'busNumber', message: 'busNumber is required.' });
  }
  if (!isNonEmptyString(data.registrationNumber)) {
    issues.push({ field: 'registrationNumber', message: 'registrationNumber is required.' });
  }

  const totalSeats = Number(data.totalSeats);
  const studentSeats = Number(data.studentSeats);
  const facultySeats = Number(data.facultySeats);

  if (!Number.isFinite(totalSeats) || totalSeats <= 0) {
    issues.push({ field: 'totalSeats', message: 'totalSeats must be a positive number.' });
  }
  if (!Number.isFinite(studentSeats) || studentSeats < 0) {
    issues.push({ field: 'studentSeats', message: 'studentSeats must be >= 0.' });
  }
  if (!Number.isFinite(facultySeats) || facultySeats < 0) {
    issues.push({ field: 'facultySeats', message: 'facultySeats must be >= 0.' });
  }
  if (
    Number.isFinite(totalSeats) &&
    Number.isFinite(studentSeats) &&
    Number.isFinite(facultySeats) &&
    studentSeats + facultySeats > totalSeats
  ) {
    issues.push({
      field: 'totalSeats',
      message: 'studentSeats + facultySeats cannot exceed totalSeats.',
    });
  }

  if (data.status !== undefined && !VEHICLE_STATUSES.includes(data.status as VehicleStatus)) {
    issues.push({
      field: 'status',
      message: `status must be one of: ${VEHICLE_STATUSES.join(', ')}.`,
    });
  }

  if (issues.length > 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid vehicle payload.', issues);
  }

  return {
    busNumber: data.busNumber as string,
    registrationNumber: data.registrationNumber as string,
    totalSeats,
    studentSeats,
    facultySeats,
    ...(isNonEmptyString(data.routeId) ? { routeId: data.routeId } : {}),
    ...(data.status ? { status: data.status as VehicleStatus } : {}),
    ...(typeof data.readinessConfirmed === 'boolean'
      ? { readinessConfirmed: data.readinessConfirmed }
      : {}),
    ...(isNonEmptyString(data.lastServiceDate) ? { lastServiceDate: data.lastServiceDate } : {}),
    ...(data.nextServiceKm !== undefined ? { nextServiceKm: Number(data.nextServiceKm) } : {}),
  };
}

export function validateUpdateVehicleBody(body: unknown): UpdateVehicleInput {
  const data = (body ?? {}) as Record<string, unknown>;
  if (data.status !== undefined && !VEHICLE_STATUSES.includes(data.status as VehicleStatus)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid vehicle status.');
  }

  const updatable: UpdateVehicleInput = {
    ...(isNonEmptyString(data.busNumber) ? { busNumber: data.busNumber } : {}),
    ...(isNonEmptyString(data.registrationNumber)
      ? { registrationNumber: data.registrationNumber }
      : {}),
    ...(typeof data.routeId === 'string' ? { routeId: data.routeId } : {}),
    ...(typeof data.driverUid === 'string' ? { driverUid: data.driverUid } : {}),
    ...(typeof data.inchargeUid === 'string' ? { inchargeUid: data.inchargeUid } : {}),
    ...(data.totalSeats !== undefined ? { totalSeats: Number(data.totalSeats) } : {}),
    ...(data.studentSeats !== undefined ? { studentSeats: Number(data.studentSeats) } : {}),
    ...(data.facultySeats !== undefined ? { facultySeats: Number(data.facultySeats) } : {}),
    ...(data.status ? { status: data.status as VehicleStatus } : {}),
    ...(typeof data.readinessConfirmed === 'boolean'
      ? { readinessConfirmed: data.readinessConfirmed }
      : {}),
    ...(typeof data.lastServiceDate === 'string'
      ? { lastServiceDate: data.lastServiceDate }
      : {}),
    ...(data.nextServiceKm !== undefined ? { nextServiceKm: Number(data.nextServiceKm) } : {}),
  };

  if (Object.keys(updatable).length === 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'At least one updatable vehicle field is required.');
  }

  return updatable;
}

export function validateImportPayload(body: unknown): {
  entityType: ImportEntityType;
  records: Record<string, unknown>[];
} {
  const data = (body ?? {}) as Record<string, unknown>;
  if (data.entityType !== 'users' && data.entityType !== 'vehicles') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'entityType must be "users" or "vehicles".');
  }
  if (!Array.isArray(data.records)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'records must be an array.');
  }
  return {
    entityType: data.entityType,
    records: data.records as Record<string, unknown>[],
  };
}

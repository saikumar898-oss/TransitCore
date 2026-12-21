import {
  PASSENGER_CATEGORIES,
  USER_ROLES,
  USER_STATUSES,
  type CreateUserInput,
  type PassengerCategory,
  type UpdateUserInput,
  type UserFilterQuery,
  type UserRole,
  type UserStatus,
} from '../models/user.model';
import { HttpError } from '../utils/appError';
import { isValidInstitutionalId, normalizeInstitutionalId } from '../utils/institutionalId';

interface FieldIssue {
  field: string;
  message: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateCreateUserBody(body: unknown): CreateUserInput {
  const data = (body ?? {}) as Record<string, unknown>;
  const issues: FieldIssue[] = [];

  if (!isNonEmptyString(data.institutionalId)) {
    issues.push({ field: 'institutionalId', message: 'Institutional ID is required.' });
  } else {
    const normalized = normalizeInstitutionalId(data.institutionalId);
    if (!isValidInstitutionalId(normalized)) {
      issues.push({
        field: 'institutionalId',
        message: 'Institutional ID must be 3–50 characters (A-Z, 0-9, ., _, -, @).',
      });
    }
  }

  if (!isNonEmptyString(data.displayName)) {
    issues.push({ field: 'displayName', message: 'Display name is required.' });
  }

  if (typeof data.password !== 'string' || data.password.length < 6) {
    issues.push({ field: 'password', message: 'Initial password must be at least 6 characters.' });
  }

  if (!USER_ROLES.includes(data.role as UserRole)) {
    issues.push({
      field: 'role',
      message: `Role must be one of: ${USER_ROLES.join(', ')}.`,
    });
  }

  if (
    data.passengerCategory !== undefined &&
    !PASSENGER_CATEGORIES.includes(data.passengerCategory as PassengerCategory)
  ) {
    issues.push({
      field: 'passengerCategory',
      message: `Passenger category must be one of: ${PASSENGER_CATEGORIES.join(', ')}.`,
    });
  }

  if (data.authEmail !== undefined && (!isNonEmptyString(data.authEmail) || !data.authEmail.includes('@'))) {
    issues.push({ field: 'authEmail', message: 'authEmail must be a valid email address.' });
  }

  if (issues.length > 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid user provisioning payload.', issues);
  }

  return {
    institutionalId: data.institutionalId as string,
    password: data.password as string,
    displayName: data.displayName as string,
    role: data.role as UserRole,
    ...(data.authEmail ? { authEmail: data.authEmail as string } : {}),
    ...(data.passengerCategory ? { passengerCategory: data.passengerCategory as PassengerCategory } : {}),
    ...(typeof data.department === 'string' ? { department: data.department } : {}),
    ...(typeof data.phone === 'string' ? { phone: data.phone } : {}),
    ...(typeof data.assignedVehicleId === 'string'
      ? { assignedVehicleId: data.assignedVehicleId }
      : {}),
  };
}

export function validateUpdateUserBody(body: unknown): UpdateUserInput {
  const data = (body ?? {}) as Record<string, unknown>;
  const issues: FieldIssue[] = [];

  if (data.institutionalId !== undefined) {
    if (!isNonEmptyString(data.institutionalId)) {
      issues.push({ field: 'institutionalId', message: 'Institutional ID cannot be empty.' });
    } else if (!isValidInstitutionalId(normalizeInstitutionalId(data.institutionalId))) {
      issues.push({
        field: 'institutionalId',
        message: 'Institutional ID must be 3–50 characters (A-Z, 0-9, ., _, -, @).',
      });
    }
  }

  if (data.displayName !== undefined && !isNonEmptyString(data.displayName)) {
    issues.push({ field: 'displayName', message: 'Display name cannot be empty.' });
  }

  if (data.role !== undefined && !USER_ROLES.includes(data.role as UserRole)) {
    issues.push({ field: 'role', message: `Role must be one of: ${USER_ROLES.join(', ')}.` });
  }

  if (
    data.passengerCategory !== undefined &&
    !PASSENGER_CATEGORIES.includes(data.passengerCategory as PassengerCategory)
  ) {
    issues.push({
      field: 'passengerCategory',
      message: `Passenger category must be one of: ${PASSENGER_CATEGORIES.join(', ')}.`,
    });
  }

  const hasAnyUpdatableField =
    data.institutionalId !== undefined ||
    data.displayName !== undefined ||
    data.role !== undefined ||
    data.passengerCategory !== undefined ||
    data.department !== undefined ||
    data.phone !== undefined ||
    data.assignedVehicleId !== undefined;

  if (!hasAnyUpdatableField) {
    issues.push({ field: 'body', message: 'At least one updatable field is required.' });
  }

  if (issues.length > 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid user update payload.', issues);
  }

  return {
    ...(data.institutionalId !== undefined
      ? { institutionalId: data.institutionalId as string }
      : {}),
    ...(data.displayName !== undefined ? { displayName: data.displayName as string } : {}),
    ...(data.role !== undefined ? { role: data.role as UserRole } : {}),
    ...(data.passengerCategory !== undefined
      ? { passengerCategory: data.passengerCategory as PassengerCategory }
      : {}),
    ...(typeof data.department === 'string' ? { department: data.department } : {}),
    ...(typeof data.phone === 'string' ? { phone: data.phone } : {}),
    ...(typeof data.assignedVehicleId === 'string'
      ? { assignedVehicleId: data.assignedVehicleId }
      : {}),
  };
}

export function validateStatusBody(body: unknown): UserStatus {
  const data = (body ?? {}) as Record<string, unknown>;
  if (!USER_STATUSES.includes(data.status as UserStatus)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid status payload.', [
      { field: 'status', message: `Status must be one of: ${USER_STATUSES.join(', ')}.` },
    ]);
  }
  return data.status as UserStatus;
}

export function validateUserFilterQuery(query: Record<string, unknown>): UserFilterQuery {
  const filters: UserFilterQuery = {};
  if (typeof query.role === 'string' && query.role.length > 0) {
    if (!USER_ROLES.includes(query.role as UserRole)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid role filter.');
    }
    filters.role = query.role as UserRole;
  }
  if (typeof query.status === 'string' && query.status.length > 0) {
    if (!USER_STATUSES.includes(query.status as UserStatus)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid status filter.');
    }
    filters.status = query.status as UserStatus;
  }
  if (typeof query.search === 'string' && query.search.trim().length > 0) {
    filters.search = query.search.trim();
  }
  return filters;
}

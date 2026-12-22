import type {
  CreateVehicleInput,
  ImportCommitResult,
  ImportEntityType,
  ImportPreviewResult,
  ImportValidationIssue,
} from '../models/fleet.model';
import {
  PASSENGER_CATEGORIES,
  USER_ROLES,
  type CreateUserInput,
  type PassengerCategory,
  type UserRole,
} from '../models/user.model';
import {
  FirestoreAuditRepository,
  type IAuditRepository,
} from '../repositories/audit.repository';
import type { IVehicleRepository } from '../repositories/fleet.repository';
import { FirestoreVehicleRepository } from '../repositories/fleet.repository';
import type { IUserRepository } from '../repositories/user.repository';
import { FirestoreUserRepository } from '../repositories/user.repository';
import { HttpError } from '../utils/appError';
import { isValidInstitutionalId, normalizeInstitutionalId } from '../utils/institutionalId';
import { FleetService } from './fleet.service';
import { UserService } from './user.service';

export class ImportService {
  private readonly userRepo: IUserRepository;
  private readonly vehicleRepo: IVehicleRepository;
  private readonly userService: UserService;
  private readonly fleetService: FleetService;
  private readonly auditRepo: IAuditRepository;

  constructor(
    userRepo: IUserRepository = new FirestoreUserRepository(),
    vehicleRepo: IVehicleRepository = new FirestoreVehicleRepository(),
    userService?: UserService,
    fleetService?: FleetService,
    auditRepo: IAuditRepository = new FirestoreAuditRepository()
  ) {
    this.userRepo = userRepo;
    this.vehicleRepo = vehicleRepo;
    this.auditRepo = auditRepo;
    this.userService = userService ?? new UserService(userRepo, auditRepo);
    this.fleetService = fleetService ?? new FleetService(vehicleRepo, auditRepo);
  }

  async previewImport(
    entityType: ImportEntityType,
    rawRows: Record<string, unknown>[]
  ): Promise<ImportPreviewResult> {
    if (rawRows.length === 0) {
      throw new HttpError(400, 'EMPTY_IMPORT', 'Provide at least one record to preview.');
    }
    if (rawRows.length > 100) {
      throw new HttpError(
        400,
        'IMPORT_LIMIT_EXCEEDED',
        'A maximum of 100 records can be imported per batch.'
      );
    }

    const errors: ImportValidationIssue[] = [];
    const duplicateIds: string[] = [];
    const seenIds = new Set<string>();
    const previewRows: Record<string, unknown>[] = [];

    for (let idx = 0; idx < rawRows.length; idx++) {
      const row = rawRows[idx] ?? {};

      if (entityType === 'users') {
        const rawId = typeof row.institutionalId === 'string' ? row.institutionalId : '';
        const normalizedId = normalizeInstitutionalId(rawId);

        if (!normalizedId || !isValidInstitutionalId(normalizedId)) {
          errors.push({
            rowIndex: idx,
            identifier: rawId || `row-${idx + 1}`,
            message: 'Invalid or missing institutionalId.',
          });
          continue;
        }

        if (seenIds.has(normalizedId)) {
          duplicateIds.push(normalizedId);
          errors.push({
            rowIndex: idx,
            identifier: normalizedId,
            message: 'Duplicate institutionalId within import batch.',
          });
          continue;
        }
        seenIds.add(normalizedId);

        const existing = await this.userRepo.findByInstitutionalId(normalizedId);
        if (existing) {
          duplicateIds.push(normalizedId);
          errors.push({
            rowIndex: idx,
            identifier: normalizedId,
            message: 'Institutional ID already exists in Firestore.',
          });
          continue;
        }

        const displayName = typeof row.displayName === 'string' ? row.displayName.trim() : '';
        const role = row.role as UserRole;
        const password = typeof row.password === 'string' ? row.password : '';
        const passengerCategory = row.passengerCategory as PassengerCategory | undefined;

        if (!displayName) {
          errors.push({ rowIndex: idx, identifier: normalizedId, message: 'displayName is required.' });
          continue;
        }
        if (!USER_ROLES.includes(role)) {
          errors.push({ rowIndex: idx, identifier: normalizedId, message: 'Invalid role.' });
          continue;
        }
        if (password.length < 8) {
          errors.push({
            rowIndex: idx,
            identifier: normalizedId,
            message: 'Initial password must be at least 8 characters.',
          });
          continue;
        }
        if (passengerCategory && !PASSENGER_CATEGORIES.includes(passengerCategory)) {
          errors.push({
            rowIndex: idx,
            identifier: normalizedId,
            message: 'Invalid passengerCategory.',
          });
          continue;
        }

        previewRows.push({
          institutionalId: normalizedId,
          displayName,
          role,
          ...(passengerCategory ? { passengerCategory } : {}),
          ...(typeof row.department === 'string' ? { department: row.department.trim() } : {}),
        });
      } else {
        const busNumber = typeof row.busNumber === 'string' ? row.busNumber.trim() : '';
        const reg =
          typeof row.registrationNumber === 'string'
            ? row.registrationNumber.trim().toUpperCase()
            : '';
        const totalSeats = Number(row.totalSeats);
        const studentSeats = Number(row.studentSeats);
        const facultySeats = Number(row.facultySeats);

        if (!busNumber || !reg) {
          errors.push({
            rowIndex: idx,
            identifier: reg || busNumber || `row-${idx + 1}`,
            message: 'busNumber and registrationNumber are required.',
          });
          continue;
        }
        if (seenIds.has(reg)) {
          duplicateIds.push(reg);
          errors.push({
            rowIndex: idx,
            identifier: reg,
            message: 'Duplicate registrationNumber within import batch.',
          });
          continue;
        }
        seenIds.add(reg);

        const existingVeh = await this.vehicleRepo.findByRegistration(reg);
        if (existingVeh) {
          duplicateIds.push(reg);
          errors.push({
            rowIndex: idx,
            identifier: reg,
            message: 'Vehicle registration already exists in Firestore.',
          });
          continue;
        }

        if (
          !Number.isFinite(totalSeats) ||
          !Number.isFinite(studentSeats) ||
          !Number.isFinite(facultySeats) ||
          totalSeats <= 0 ||
          studentSeats + facultySeats > totalSeats
        ) {
          errors.push({
            rowIndex: idx,
            identifier: reg,
            message: 'Invalid seat capacity breakdown.',
          });
          continue;
        }

        previewRows.push({
          busNumber,
          registrationNumber: reg,
          totalSeats,
          studentSeats,
          facultySeats,
        });
      }
    }

    return {
      entityType,
      totalRows: rawRows.length,
      validCount: previewRows.length,
      duplicateIds,
      errors,
      previewRows,
      canCommit: previewRows.length > 0 && errors.length === 0,
    };
  }

  async commitImport(
    entityType: ImportEntityType,
    rawRows: Record<string, unknown>[],
    actor: { uid: string; role: UserRole }
  ): Promise<ImportCommitResult> {
    const preview = await this.previewImport(entityType, rawRows);
    if (!preview.canCommit) {
      throw new HttpError(
        400,
        'IMPORT_VALIDATION_FAILED',
        'Import contains validation errors or duplicate IDs. Fix errors before committing.',
        preview.errors
      );
    }

    const createdIds: string[] = [];

    if (entityType === 'users') {
      for (const row of rawRows) {
        const input: CreateUserInput = {
          institutionalId: String(row.institutionalId),
          password: String(row.password),
          displayName: String(row.displayName),
          role: row.role as UserRole,
          ...(row.passengerCategory
            ? { passengerCategory: row.passengerCategory as PassengerCategory }
            : {}),
          ...(typeof row.department === 'string' ? { department: row.department } : {}),
          ...(typeof row.phone === 'string' ? { phone: row.phone } : {}),
          ...(typeof row.assignedVehicleId === 'string'
            ? { assignedVehicleId: row.assignedVehicleId }
            : {}),
        };
        const created = await this.userService.createUser(input, actor);
        createdIds.push(created.institutionalId);
      }
    } else {
      for (const row of rawRows) {
        const input: CreateVehicleInput = {
          busNumber: String(row.busNumber),
          registrationNumber: String(row.registrationNumber),
          totalSeats: Number(row.totalSeats),
          studentSeats: Number(row.studentSeats),
          facultySeats: Number(row.facultySeats),
          ...(typeof row.routeId === 'string' ? { routeId: row.routeId } : {}),
        };
        const created = await this.fleetService.createVehicle(input, actor);
        createdIds.push(created.vehicleId);
      }
    }

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'IMPORT_COMMITTED',
      resourceType: 'import',
      resourceId: entityType,
      metadata: {
        entityType,
        createdCount: createdIds.length,
        createdIds,
      },
      timestamp: new Date().toISOString(),
    });

    return {
      entityType,
      createdCount: createdIds.length,
      skippedCount: 0,
      createdIds,
    };
  }
}

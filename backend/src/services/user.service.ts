import type { Auth } from 'firebase-admin/auth';
import { getFirebaseAuth } from '../config/firebase';
import type {
  CreateUserInput,
  InstitutionalUserRecord,
  UpdateUserInput,
  UserFilterQuery,
  UserRole,
  UserStatus,
} from '../models/user.model';
import {
  FirestoreAuditRepository,
  type IAuditRepository,
} from '../repositories/audit.repository';
import {
  FirestoreUserRepository,
  type IUserRepository,
} from '../repositories/user.repository';
import { HttpError } from '../utils/appError';
import {
  mapInstitutionalIdToAuthEmail,
  normalizeInstitutionalId,
} from '../utils/institutionalId';

export interface AuthProviderAdapter {
  createUser(params: {
    email: string;
    password: string;
    displayName: string;
    disabled?: boolean;
  }): Promise<{ uid: string }>;
  setCustomUserClaims(uid: string, claims: Record<string, unknown>): Promise<void>;
  updateUser(uid: string, params: { displayName?: string; disabled?: boolean }): Promise<unknown>;
  deleteUser(uid: string): Promise<void>;
  revokeRefreshTokens(uid: string): Promise<void>;
}

export class UserService {
  private readonly userRepo: IUserRepository;
  private readonly auditRepo: IAuditRepository;
  private readonly authAdapter: AuthProviderAdapter;

  constructor(
    userRepo: IUserRepository = new FirestoreUserRepository(),
    auditRepo: IAuditRepository = new FirestoreAuditRepository(),
    authAdapter?: AuthProviderAdapter
  ) {
    this.userRepo = userRepo;
    this.auditRepo = auditRepo;
    this.authAdapter = authAdapter ?? (getFirebaseAuth() as unknown as Auth);
  }

  async listUsers(filters: UserFilterQuery): Promise<InstitutionalUserRecord[]> {
    return this.userRepo.listUsers(filters);
  }

  async getUserByUid(uid: string): Promise<InstitutionalUserRecord> {
    const user = await this.userRepo.findByUid(uid);
    if (!user) {
      throw new HttpError(404, 'USER_NOT_FOUND', 'User not found.');
    }
    return user;
  }

  async createUser(
    input: CreateUserInput,
    actor: { uid: string; role: UserRole | 'system' }
  ): Promise<InstitutionalUserRecord> {
    const institutionalId = normalizeInstitutionalId(input.institutionalId);
    const existing = await this.userRepo.findByInstitutionalId(institutionalId);
    if (existing) {
      throw new HttpError(
        409,
        'INSTITUTIONAL_ID_EXISTS',
        `Institutional ID "${institutionalId}" is already registered.`
      );
    }

    const authEmail = input.authEmail
      ? input.authEmail.trim().toLowerCase()
      : mapInstitutionalIdToAuthEmail(institutionalId);

    const createdAuthUser = await this.authAdapter.createUser({
      email: authEmail,
      password: input.password,
      displayName: input.displayName.trim(),
      disabled: false,
    });

    const now = new Date().toISOString();
    const record: InstitutionalUserRecord = {
      uid: createdAuthUser.uid,
      institutionalId,
      authEmail,
      displayName: input.displayName.trim(),
      role: input.role,
      status: 'active',
      ...(input.passengerCategory ? { passengerCategory: input.passengerCategory } : {}),
      ...(input.department ? { department: input.department.trim() } : {}),
      ...(input.phone ? { phone: input.phone.trim() } : {}),
      ...(input.assignedVehicleId ? { assignedVehicleId: input.assignedVehicleId.trim() } : {}),
      createdAt: now,
      updatedAt: now,
      createdBy: actor.uid,
    };

    try {
      await this.authAdapter.setCustomUserClaims(createdAuthUser.uid, {
        role: record.role,
        institutionalId: record.institutionalId,
      });
      await this.userRepo.createUserWithUniqueId(record);
    } catch (err) {
      // Compensating rollback so orphaned Firebase Auth users are not left behind.
      await this.authAdapter.deleteUser(createdAuthUser.uid).catch(() => undefined);
      throw err;
    }

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'USER_CREATED',
      resourceType: 'user',
      resourceId: record.uid,
      metadata: {
        institutionalId: record.institutionalId,
        role: record.role,
      },
      timestamp: now,
    });

    return record;
  }

  async updateUser(
    uid: string,
    input: UpdateUserInput,
    actor: { uid: string; role: UserRole }
  ): Promise<InstitutionalUserRecord> {
    const current = await this.getUserByUid(uid);

    if (uid === actor.uid && input.role && input.role !== 'admin') {
      throw new HttpError(
        400,
        'SELF_ROLE_DEMOTION_FORBIDDEN',
        'An active Transport Admin cannot demote their own role.'
      );
    }

    const nextInstitutionalId = input.institutionalId
      ? normalizeInstitutionalId(input.institutionalId)
      : undefined;

    const now = new Date().toISOString();
    const updates: Partial<InstitutionalUserRecord> = {
      ...(nextInstitutionalId ? { institutionalId: nextInstitutionalId } : {}),
      ...(input.displayName ? { displayName: input.displayName.trim() } : {}),
      ...(input.role ? { role: input.role } : {}),
      ...(input.passengerCategory ? { passengerCategory: input.passengerCategory } : {}),
      ...(input.department !== undefined ? { department: input.department.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.assignedVehicleId !== undefined
        ? { assignedVehicleId: input.assignedVehicleId.trim() }
        : {}),
      updatedAt: now,
    };

    const updated = await this.userRepo.updateUser(uid, updates, current.institutionalId);

    if (input.displayName) {
      await this.authAdapter.updateUser(uid, { displayName: updated.displayName });
    }
    if (input.role || nextInstitutionalId) {
      await this.authAdapter.setCustomUserClaims(uid, {
        role: updated.role,
        institutionalId: updated.institutionalId,
      });
    }

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'USER_UPDATED',
      resourceType: 'user',
      resourceId: uid,
      metadata: {
        updatedFields: Object.keys(input),
        role: updated.role,
        institutionalId: updated.institutionalId,
      },
      timestamp: now,
    });

    return updated;
  }

  async updateUserStatus(
    uid: string,
    status: UserStatus,
    actor: { uid: string; role: UserRole }
  ): Promise<InstitutionalUserRecord> {
    if (uid === actor.uid && status === 'inactive') {
      throw new HttpError(
        400,
        'SELF_DEACTIVATION_FORBIDDEN',
        'An active Transport Admin cannot deactivate their own account.'
      );
    }

    await this.getUserByUid(uid);
    const now = new Date().toISOString();
    const updated = await this.userRepo.updateStatus(uid, status, now);

    await this.authAdapter.updateUser(uid, { disabled: status === 'inactive' });
    if (status === 'inactive') {
      await this.authAdapter.revokeRefreshTokens(uid);
    }

    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: status === 'active' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      resourceType: 'user',
      resourceId: uid,
      metadata: { status },
      timestamp: now,
    });

    return updated;
  }
}

import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app';
import { FleetController } from '../src/controllers/fleet.controller';
import { createRequireAuth, type TokenVerifier } from '../src/middleware/auth.middleware';
import type { AuditLogRecord } from '../src/models/audit.model';
import type { VehicleRecord, VehicleStatus } from '../src/models/fleet.model';
import type { InstitutionalUserRecord, UserFilterQuery, UserRole, UserStatus } from '../src/models/user.model';
import type { IAuditRepository } from '../src/repositories/audit.repository';
import type { IVehicleRepository } from '../src/repositories/fleet.repository';
import type { IUserRepository } from '../src/repositories/user.repository';
import { createAdminImportRoutes, createFleetRoutes } from '../src/routes/fleet.routes';
import { AuthService } from '../src/services/auth.service';
import { FleetService } from '../src/services/fleet.service';
import { ImportService } from '../src/services/import.service';
import { type AuthProviderAdapter, UserService } from '../src/services/user.service';
import { HttpError } from '../src/utils/appError';

class MemUserRepo implements IUserRepository {
  public users = new Map<string, InstitutionalUserRecord>();
  public idIndex = new Map<string, string>();
  async findByUid(uid: string) { return this.users.get(uid) ?? null; }
  async findByInstitutionalId(id: string) {
    const uid = this.idIndex.get(id);
    return uid ? this.users.get(uid) ?? null : null;
  }
  async listUsers(_f: UserFilterQuery) { return Array.from(this.users.values()); }
  async createUserWithUniqueId(r: InstitutionalUserRecord) {
    if (this.idIndex.has(r.institutionalId)) throw new HttpError(409, 'INSTITUTIONAL_ID_EXISTS', 'Dup');
    this.idIndex.set(r.institutionalId, r.uid);
    this.users.set(r.uid, r);
    return r;
  }
  async updateUser(uid: string, u: Partial<InstitutionalUserRecord>) {
    const cur = this.users.get(uid)!;
    const merged = { ...cur, ...u };
    this.users.set(uid, merged);
    return merged;
  }
  async updateStatus(uid: string, status: UserStatus, updatedAt: string) {
    return this.updateUser(uid, { status, updatedAt });
  }
  async hasAnyUserWithRole(role: UserRole) {
    return Array.from(this.users.values()).some((u) => u.role === role);
  }
}

class MemVehicleRepo implements IVehicleRepository {
  public vehicles = new Map<string, VehicleRecord>();
  async listVehicles(status?: VehicleStatus) {
    const all = Array.from(this.vehicles.values());
    return status ? all.filter((v) => v.status === status) : all;
  }
  async findById(id: string) { return this.vehicles.get(id) ?? null; }
  async findByRegistration(reg: string) {
    return Array.from(this.vehicles.values()).find((v) => v.registrationNumber === reg) ?? null;
  }
  async createVehicle(r: VehicleRecord) {
    if (await this.findByRegistration(r.registrationNumber)) {
      throw new HttpError(409, 'REGISTRATION_EXISTS', 'Duplicate registration');
    }
    this.vehicles.set(r.vehicleId, r);
    return r;
  }
  async updateVehicle(id: string, u: Partial<VehicleRecord>) {
    const cur = this.vehicles.get(id);
    if (!cur) throw new HttpError(404, 'VEHICLE_NOT_FOUND', 'Not found');
    const merged = { ...cur, ...u };
    this.vehicles.set(id, merged);
    return merged;
  }
}

class MemAuditRepo implements IAuditRepository {
  public logs: AuditLogRecord[] = [];
  async record(entry: AuditLogRecord) {
    this.logs.push(entry);
    return `log-${this.logs.length}`;
  }
}

class StubAuthAdapter implements AuthProviderAdapter {
  private seq = 1;
  async createUser() { return { uid: `syn-${this.seq++}` }; }
  async setCustomUserClaims() {}
  async updateUser() {}
  async deleteUser() {}
  async revokeRefreshTokens() {}
}

async function reqJson(
  server: http.Server,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: unknown
) {
  const addr = server.address() as { port: number };
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

test('Phase 2 Fleet Management & CSV/JSON Import Preview/Commit with RBAC', async () => {
  const userRepo = new MemUserRepo();
  const vehicleRepo = new MemVehicleRepo();
  const auditRepo = new MemAuditRepo();
  const authAdapter = new StubAuthAdapter();

  await userRepo.createUserWithUniqueId({
    uid: 'admin-1',
    institutionalId: 'ADMIN001',
    authEmail: 'admin001@transitcore.campus.edu',
    displayName: 'Transport Admin',
    role: 'admin',
    status: 'active',
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
    createdBy: 'system',
  });
  await userRepo.createUserWithUniqueId({
    uid: 'stu-1',
    institutionalId: 'STU001',
    authEmail: 'stu001@transitcore.campus.edu',
    displayName: 'Demo Student',
    role: 'student',
    status: 'active',
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
    createdBy: 'admin-1',
  });

  const verifier: TokenVerifier = {
    async verifyIdToken(token: string) {
      if (token === 'admin-tok') return { uid: 'admin-1' };
      if (token === 'stu-tok') return { uid: 'stu-1' };
      throw new HttpError(401, 'INVALID_AUTH_TOKEN', 'Invalid token');
    },
  };

  const requireAuth = createRequireAuth(verifier, new AuthService(userRepo));
  const fleetService = new FleetService(vehicleRepo, auditRepo);
  const userService = new UserService(userRepo, auditRepo, authAdapter);
  const importService = new ImportService(userRepo, vehicleRepo, userService, fleetService, auditRepo);
  const controller = new FleetController(fleetService, importService);

  const app = createApp({
    fleetRouter: createFleetRoutes(controller, requireAuth),
    adminImportRouter: createAdminImportRoutes(controller, requireAuth),
  });

  const server = app.listen(0);
  try {
    // 1. Student blocked from fleet vehicles
    const stuRes = await reqJson(server, 'GET', '/api/fleet/vehicles', {
      authorization: 'Bearer stu-tok',
    });
    assert.equal(stuRes.status, 403);

    // 2. Admin creates Bus 07 -> 201
    const createBus = await reqJson(
      server,
      'POST',
      '/api/fleet/vehicles',
      { authorization: 'Bearer admin-tok' },
      {
        busNumber: 'Bus 07',
        registrationNumber: 'DEMO-AP30-07',
        totalSeats: 70,
        studentSeats: 60,
        facultySeats: 10,
        routeId: 'route-04',
      }
    );
    assert.equal(createBus.status, 201);

    // 3. Invalid seat allocation -> 400
    const badSeats = await reqJson(
      server,
      'POST',
      '/api/fleet/vehicles',
      { authorization: 'Bearer admin-tok' },
      {
        busNumber: 'Bus 08',
        registrationNumber: 'DEMO-AP30-08',
        totalSeats: 50,
        studentSeats: 45,
        facultySeats: 10,
      }
    );
    assert.equal(badSeats.status, 400);

    // 4. Import preview rejects duplicate STU001
    const badPreview = await reqJson(
      server,
      'POST',
      '/api/admin/import/preview',
      { authorization: 'Bearer admin-tok' },
      {
        entityType: 'users',
        records: [
          {
            institutionalId: 'STU001',
            displayName: 'Dup Student',
            role: 'student',
            password: 'Password#123',
          },
        ],
      }
    );
    assert.equal(badPreview.status, 200);
    const previewData = (badPreview.body.data as { preview: { canCommit: boolean; duplicateIds: string[] } }).preview;
    assert.equal(previewData.canCommit, false);
    assert.deepEqual(previewData.duplicateIds, ['STU001']);

    // 5. Valid import preview & commit
    const validCommit = await reqJson(
      server,
      'POST',
      '/api/admin/import/commit',
      { authorization: 'Bearer admin-tok' },
      {
        entityType: 'users',
        records: [
          {
            institutionalId: 'AITAM-STU-002',
            displayName: 'Venkata Lakshmi Prasanna',
            role: 'student',
            passengerCategory: 'student',
            department: 'ECE',
            password: 'Password#2026',
          },
        ],
      }
    );
    assert.equal(validCommit.status, 201);
    assert.equal((validCommit.body.data as { result: { createdCount: number } }).result.createdCount, 1);
  } finally {
    server.close();
  }
});

import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app';
import { AdminUserController } from '../src/controllers/adminUser.controller';
import { createRequireAuth, type TokenVerifier } from '../src/middleware/auth.middleware';
import type { AuditLogRecord } from '../src/models/audit.model';
import type {
  InstitutionalUserRecord,
  UserFilterQuery,
  UserRole,
  UserStatus,
} from '../src/models/user.model';
import type { IAuditRepository } from '../src/repositories/audit.repository';
import type { IUserRepository } from '../src/repositories/user.repository';
import { createAdminUserRoutes } from '../src/routes/adminUser.routes';
import { createAuthRoutes } from '../src/routes/auth.routes';
import { AuthService } from '../src/services/auth.service';
import { type AuthProviderAdapter, UserService } from '../src/services/user.service';
import { HttpError } from '../src/utils/appError';
import {
  mapInstitutionalIdToAuthEmail,
  normalizeInstitutionalId,
} from '../src/utils/institutionalId';

class InMemoryUserRepo implements IUserRepository {
  public users = new Map<string, InstitutionalUserRecord>();
  public idIndex = new Map<string, string>();

  async findByUid(uid: string) {
    return this.users.get(uid) ?? null;
  }

  async findByInstitutionalId(normalizedId: string) {
    const uid = this.idIndex.get(normalizedId);
    return uid ? this.users.get(uid) ?? null : null;
  }

  async listUsers(filters: UserFilterQuery) {
    let list = Array.from(this.users.values());
    if (filters.role) list = list.filter((u) => u.role === filters.role);
    if (filters.status) list = list.filter((u) => u.status === filters.status);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (u) =>
          u.displayName.toLowerCase().includes(q) ||
          u.institutionalId.toLowerCase().includes(q) ||
          u.authEmail.toLowerCase().includes(q)
      );
    }
    return list;
  }

  async createUserWithUniqueId(record: InstitutionalUserRecord) {
    if (this.idIndex.has(record.institutionalId)) {
      throw new HttpError(409, 'INSTITUTIONAL_ID_EXISTS', 'Duplicate institutional ID');
    }
    this.idIndex.set(record.institutionalId, record.uid);
    this.users.set(record.uid, record);
    return record;
  }

  async updateUser(
    uid: string,
    updates: Partial<InstitutionalUserRecord>,
    previousInstitutionalId?: string
  ) {
    const existing = this.users.get(uid);
    if (!existing) throw new HttpError(404, 'USER_NOT_FOUND', 'User not found');
    if (updates.institutionalId && updates.institutionalId !== existing.institutionalId) {
      if (this.idIndex.has(updates.institutionalId)) {
        throw new HttpError(409, 'INSTITUTIONAL_ID_EXISTS', 'Duplicate institutional ID');
      }
      this.idIndex.delete(previousInstitutionalId ?? existing.institutionalId);
      this.idIndex.set(updates.institutionalId, uid);
    }
    const merged = { ...existing, ...updates };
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

class InMemoryAuditRepo implements IAuditRepository {
  public logs: AuditLogRecord[] = [];
  async record(entry: AuditLogRecord) {
    const id = `log-${this.logs.length + 1}`;
    this.logs.push({ ...entry, logId: id });
    return id;
  }
}

class SyntheticAuthAdapter implements AuthProviderAdapter {
  private seq = 1;
  public claims = new Map<string, Record<string, unknown>>();
  public disabled = new Map<string, boolean>();
  public revokedUids: string[] = [];

  async createUser(params: { email: string; password: string; displayName: string }) {
    const uid = `syn-uid-${this.seq++}`;
    this.disabled.set(uid, false);
    return { uid };
  }
  async setCustomUserClaims(uid: string, claims: Record<string, unknown>) {
    this.claims.set(uid, claims);
  }
  async updateUser(uid: string, params: { displayName?: string; disabled?: boolean }) {
    if (params.disabled !== undefined) {
      this.disabled.set(uid, params.disabled);
    }
  }
  async deleteUser(uid: string) {
    this.claims.delete(uid);
    this.disabled.delete(uid);
  }
  async revokeRefreshTokens(uid: string) {
    this.revokedUids.push(uid);
  }
}

async function requestJson(
  server: http.Server,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: unknown
): Promise<{ status: number; body: Record<string, unknown> }> {
  const addr = server.address() as { port: number };
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = (await res.json()) as Record<string, unknown>;
  return { status: res.status, body: json };
}

test('institutionalId normalization and email mapping', () => {
  assert.equal(normalizeInstitutionalId('  22cs104 '), '22CS104');
  assert.equal(
    mapInstitutionalIdToAuthEmail('22CS104', 'transitcore.campus.edu'),
    '22cs104@transitcore.campus.edu'
  );
  assert.equal(
    mapInstitutionalIdToAuthEmail('Admin@Campus.EDU', 'transitcore.campus.edu'),
    'admin@campus.edu'
  );
});

test('Phase 1 Auth & Admin User APIs with RBAC, unique IDs, deactivation, and audit logs', async () => {
  const userRepo = new InMemoryUserRepo();
  const auditRepo = new InMemoryAuditRepo();
  const authAdapter = new SyntheticAuthAdapter();

  await userRepo.createUserWithUniqueId({
    uid: 'admin-1',
    institutionalId: 'ADM-001',
    authEmail: 'adm-001@transitcore.campus.edu',
    displayName: 'Synthetic Admin',
    role: 'admin',
    status: 'active',
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
    createdBy: 'system-bootstrap',
  });

  await userRepo.createUserWithUniqueId({
    uid: 'student-1',
    institutionalId: '22CS104',
    authEmail: '22cs104@transitcore.campus.edu',
    displayName: 'Synthetic Student',
    role: 'student',
    status: 'active',
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
    createdBy: 'admin-1',
  });

  const verifier: TokenVerifier = {
    async verifyIdToken(token: string) {
      if (token === 'token-admin') return { uid: 'admin-1' };
      if (token === 'token-student') return { uid: 'student-1' };
      if (token === 'token-unprovisioned') return { uid: 'unknown-uid' };
      throw new HttpError(401, 'INVALID_AUTH_TOKEN', 'Invalid synthetic token');
    },
  };

  const authService = new AuthService(userRepo);
  const requireAuth = createRequireAuth(verifier, authService);
  const userService = new UserService(userRepo, auditRepo, authAdapter);
  const adminController = new AdminUserController(userService);

  const app = createApp({
    authRouter: createAuthRoutes(requireAuth),
    adminUsersRouter: createAdminUserRoutes(adminController, requireAuth),
  });

  const server = app.listen(0);
  try {
    // 1. Health check
    const health = await requestJson(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    // 2. Missing token -> 401
    const noToken = await requestJson(server, 'GET', '/api/auth/me');
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body.code, 'MISSING_AUTH_TOKEN');

    // 3. Unprovisioned token -> 403
    const unprov = await requestJson(server, 'GET', '/api/auth/me', {
      authorization: 'Bearer token-unprovisioned',
    });
    assert.equal(unprov.status, 403);
    assert.equal(unprov.body.code, 'ACCOUNT_NOT_PROVISIONED');

    // 4. Student /api/auth/me -> 200 with student redirect
    const studentMe = await requestJson(server, 'GET', '/api/auth/me', {
      authorization: 'Bearer token-student',
    });
    assert.equal(studentMe.status, 200);
    assert.equal((studentMe.body.data as { portalRedirect: string }).portalRedirect, '/student/dashboard');

    // 5. Student blocked from /api/admin/users -> 403
    const studentAdminAttempt = await requestJson(server, 'GET', '/api/admin/users', {
      authorization: 'Bearer token-student',
    });
    assert.equal(studentAdminAttempt.status, 403);
    assert.equal(studentAdminAttempt.body.code, 'FORBIDDEN_ROLE');

    // 6. Admin creates Driver -> 201 + audit log + no password returned
    const createDriver = await requestJson(
      server,
      'POST',
      '/api/admin/users',
      { authorization: 'Bearer token-admin' },
      {
        institutionalId: 'drv-107',
        password: 'Synthetic#Password1',
        displayName: 'Rajesh Kumar',
        role: 'driver',
      }
    );
    assert.equal(createDriver.status, 201);
    const createdUser = (createDriver.body.data as { user: InstitutionalUserRecord }).user;
    assert.equal(createdUser.institutionalId, 'DRV-107');
    assert.equal('password' in createdUser, false);
    assert.equal(auditRepo.logs.at(-1)?.action, 'USER_CREATED');

    // 7. Duplicate institutionalId -> 409
    const dup = await requestJson(
      server,
      'POST',
      '/api/admin/users',
      { authorization: 'Bearer token-admin' },
      {
        institutionalId: 'DRV-107',
        password: 'Synthetic#Password2',
        displayName: 'Duplicate Driver',
        role: 'driver',
      }
    );
    assert.equal(dup.status, 409);
    assert.equal(dup.body.code, 'INSTITUTIONAL_ID_EXISTS');

    // 8. Admin deactivates student -> revokes tokens & blocks /api/auth/me
    const deactivate = await requestJson(
      server,
      'PATCH',
      '/api/admin/users/student-1/status',
      { authorization: 'Bearer token-admin' },
      { status: 'inactive' }
    );
    assert.equal(deactivate.status, 200);
    assert.equal(authAdapter.disabled.get('student-1'), true);
    assert.ok(authAdapter.revokedUids.includes('student-1'));

    const inactiveMe = await requestJson(server, 'GET', '/api/auth/me', {
      authorization: 'Bearer token-student',
    });
    assert.equal(inactiveMe.status, 403);
    assert.equal(inactiveMe.body.code, 'ACCOUNT_INACTIVE');
  } finally {
    server.close();
  }
});

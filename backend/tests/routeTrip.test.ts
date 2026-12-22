import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import { createApp } from '../src/app';
import { RouteTripController } from '../src/controllers/routeTrip.controller';
import type { AuditLogRecord } from '../src/models/audit.model';
import type {
  AssignmentRecord,
  CreateAssignmentInput,
  CreateRouteInput,
  CreateTripInput,
  RouteRecord,
  TripRecord,
  UpdateRouteInput,
} from '../src/models/routeTrip.model';
import type { InstitutionalUserRecord } from '../src/models/user.model';
import type { IAuditRepository } from '../src/repositories/audit.repository';
import type {
  AssignmentRepository,
  RouteRepository,
  TripRepository,
} from '../src/repositories/routeTrip.repository';
import {
  createAssignmentRoutes,
  createRouteRoutes,
  createTripRoutes,
} from '../src/routes/routeTrip.routes';
import { RouteTripService } from '../src/services/routeTrip.service';

class InMemoryRouteRepo implements RouteRepository {
  private items = new Map<string, RouteRecord>();
  async listAll() {
    return Array.from(this.items.values());
  }
  async findById(routeId: string) {
    return this.items.get(routeId) ?? null;
  }
  async findByCode(code: string) {
    return Array.from(this.items.values()).find((r) => r.code === code.toUpperCase()) ?? null;
  }
  async create(input: CreateRouteInput): Promise<RouteRecord> {
    const id = `route-${this.items.size + 1}`;
    const now = new Date().toISOString();
    const rec: RouteRecord = {
      routeId: id,
      code: input.code.toUpperCase(),
      name: input.name,
      corridor: input.corridor,
      origin: input.origin,
      destination: input.destination,
      distanceKm: input.distanceKm,
      estimatedDurationMin: input.estimatedDurationMin,
      stops: input.stops,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(id, rec);
    return rec;
  }
  async update(routeId: string, updates: UpdateRouteInput) {
    const existing = this.items.get(routeId);
    if (!existing) return null;
    const merged: RouteRecord = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    this.items.set(routeId, merged);
    return merged;
  }
}

class InMemoryAssignmentRepo implements AssignmentRepository {
  private items = new Map<string, AssignmentRecord>();
  async listAll() {
    return Array.from(this.items.values());
  }
  async findById(id: string) {
    return this.items.get(id) ?? null;
  }
  async create(input: CreateAssignmentInput): Promise<AssignmentRecord> {
    const id = `asgn-${this.items.size + 1}`;
    const now = new Date().toISOString();
    const rec: AssignmentRecord = {
      assignmentId: id,
      ...input,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(id, rec);
    return rec;
  }
}

class InMemoryTripRepo implements TripRepository {
  private items = new Map<string, TripRecord>();
  async listAll() {
    return Array.from(this.items.values());
  }
  async findById(id: string) {
    return this.items.get(id) ?? null;
  }
  async create(
    input: CreateTripInput & {
      vehicleId: string;
      routeId: string;
      driverUid: string;
      inchargeUid: string;
      shift: 'morning' | 'evening';
    }
  ): Promise<TripRecord> {
    const id = `trip-${this.items.size + 1}`;
    const now = new Date().toISOString();
    const rec: TripRecord = {
      tripId: id,
      assignmentId: input.assignmentId,
      vehicleId: input.vehicleId,
      routeId: input.routeId,
      driverUid: input.driverUid,
      inchargeUid: input.inchargeUid,
      shift: input.shift,
      serviceDate: input.serviceDate,
      status: 'scheduled',
      readinessConfirmed: Boolean(input.readinessConfirmed ?? false),
      currentStopOrder: 1,
      delayMinutes: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.items.set(id, rec);
    return rec;
  }
  async update(tripId: string, updates: Partial<TripRecord>) {
    const existing = this.items.get(tripId);
    if (!existing) return null;
    const merged: TripRecord = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    this.items.set(tripId, merged);
    return merged;
  }
}

class InMemoryAuditRepo implements IAuditRepository {
  public readonly logs: AuditLogRecord[] = [];
  async record(entry: Omit<AuditLogRecord, 'logId'>) {
    this.logs.push({ ...entry, logId: `log-${this.logs.length + 1}` });
  }
}

const actors: Record<string, InstitutionalUserRecord> = {
  'admin-token': {
    uid: 'admin-1',
    institutionalId: 'ADMIN001',
    authEmail: 'admin001@transitcore.campus.edu',
    displayName: 'Transport Admin',
    role: 'admin',
    status: 'active',
    createdAt: '',
    updatedAt: '',
  },
  'driver-token': {
    uid: 'driver-1',
    institutionalId: 'DRV001',
    authEmail: 'drv001@transitcore.campus.edu',
    displayName: 'Driver One',
    role: 'driver',
    status: 'active',
    assignedVehicleId: 'veh-07',
    createdAt: '',
    updatedAt: '',
  },
  'student-token': {
    uid: 'student-1',
    institutionalId: 'STU001',
    authEmail: 'stu001@transitcore.campus.edu',
    displayName: 'Student One',
    role: 'student',
    status: 'active',
    assignedVehicleId: 'veh-07',
    createdAt: '',
    updatedAt: '',
  },
};

function fakeAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const user = token ? actors[token] : undefined;
  if (!user) {
    res.status(401).json({ status: 'error', code: 'MISSING_AUTH_TOKEN', message: 'Unauthorized' });
    return;
  }
  req.authUser = user;
  next();
}

test('Phase 3 Routes, Assignments & Trip Lifecycle with Safety Inspection Gate and RBAC', async () => {
  const auditRepo = new InMemoryAuditRepo();
  const service = new RouteTripService(
    new InMemoryRouteRepo(),
    new InMemoryAssignmentRepo(),
    new InMemoryTripRepo(),
    auditRepo
  );
  const controller = new RouteTripController(service, async () => undefined);
  const app = createApp({
    routesRouter: createRouteRoutes(controller, fakeAuth),
    assignmentsRouter: createAssignmentRoutes(controller, fakeAuth),
    tripsRouter: createTripRoutes(controller, fakeAuth),
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Admin creates route R001
    const rRes = await fetch(`${base}/api/routes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({
        code: 'R001',
        name: 'Tekkali to AITAM',
        corridor: 'Tekkali — K. Kotturu',
        origin: 'Tekkali RTC Complex',
        destination: 'AITAM Campus',
        distanceKm: 12,
        estimatedDurationMin: 25,
        stops: [
          { id: 's1', name: 'Tekkali RTC Complex', order: 1, distanceKmFromStart: 0, scheduledArrivalOffsetMin: 0, lat: 18.61, lng: 84.23 },
          { id: 's2', name: 'AITAM Campus', order: 2, distanceKmFromStart: 12, scheduledArrivalOffsetMin: 25, lat: 18.56, lng: 84.19 },
        ],
      }),
    });
    assert.equal(rRes.status, 201);
    const rData = (await rRes.json()) as { data: { route: RouteRecord } };
    const routeId = rData.data.route.routeId;

    // 2. Admin creates assignment for driver-1
    const aRes = await fetch(`${base}/api/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({
        vehicleId: 'veh-07',
        routeId,
        driverUid: 'driver-1',
        inchargeUid: 'incharge-1',
        effectiveDate: '2026-12-22',
        shift: 'morning',
      }),
    });
    assert.equal(aRes.status, 201);
    const aData = (await aRes.json()) as { data: { assignment: AssignmentRecord } };

    // 3. Admin schedules trip (readinessConfirmed = false)
    const tRes = await fetch(`${base}/api/trips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({
        assignmentId: aData.data.assignment.assignmentId,
        serviceDate: '2026-12-22',
        readinessConfirmed: false,
      }),
    });
    assert.equal(tRes.status, 201);
    const tData = (await tRes.json()) as { data: { trip: TripRecord } };
    const tripId = tData.data.trip.tripId;

    // 4. Student cannot start trip (403)
    const stuStart = await fetch(`${base}/api/trips/${tripId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer student-token' },
      body: JSON.stringify({ readinessConfirmed: true }),
    });
    assert.equal(stuStart.status, 403);

    // 5. Driver blocked from starting trip without readiness confirmation (400)
    const blockedStart = await fetch(`${base}/api/trips/${tripId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer driver-token' },
      body: JSON.stringify({ readinessConfirmed: false }),
    });
    assert.equal(blockedStart.status, 400);

    // 6. Driver starts trip with readinessConfirmed = true (200)
    const okStart = await fetch(`${base}/api/trips/${tripId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer driver-token' },
      body: JSON.stringify({ readinessConfirmed: true }),
    });
    assert.equal(okStart.status, 200);
    const started = (await okStart.json()) as { data: { trip: TripRecord } };
    assert.equal(started.data.trip.status, 'in_progress');

    // 7. Driver ends trip (200)
    const endRes = await fetch(`${base}/api/trips/${tripId}/end`, {
      method: 'POST',
      headers: { Authorization: 'Bearer driver-token' },
    });
    assert.equal(endRes.status, 200);
    const ended = (await endRes.json()) as { data: { trip: TripRecord } };
    assert.equal(ended.data.trip.status, 'completed');

    assert.ok(auditRepo.logs.length >= 5);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

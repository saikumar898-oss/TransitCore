import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import { createApp } from '../src/app';
import { GpsController } from '../src/controllers/gps.controller';
import type { CanonicalBusLocation, TripLocationHistoryEntry } from '../src/models/gps.model';
import type { RouteRecord, TripRecord } from '../src/models/routeTrip.model';
import type { InstitutionalUserRecord } from '../src/models/user.model';
import type { IGpsRepository } from '../src/repositories/gps.repository';
import type { RouteRepository, TripRepository } from '../src/repositories/routeTrip.repository';
import { createGpsRoutes } from '../src/routes/gps.routes';
import {
  evaluateDualGpsStreams,
  GpsVerificationService,
  haversineDistanceMeters,
} from '../src/services/gpsVerification.service';

class InMemoryGpsRepo implements IGpsRepository {
  private canonical = new Map<string, CanonicalBusLocation>();
  private history: TripLocationHistoryEntry[] = [];
  private keys = new Set<string>();

  async getCanonical(vehicleId: string) {
    return this.canonical.get(vehicleId) ?? null;
  }
  async listAllCanonical() {
    return Array.from(this.canonical.values());
  }
  async saveCanonical(c: CanonicalBusLocation) {
    this.canonical.set(c.vehicleId, c);
  }
  async hasIdempotencyKey(key: string) {
    return this.keys.has(key);
  }
  async appendHistory(entry: Omit<TripLocationHistoryEntry, 'historyId'>) {
    if (entry.idempotencyKey) this.keys.add(entry.idempotencyKey);
    const full = { historyId: `h-${this.history.length + 1}`, ...entry };
    this.history.push(full);
    return full;
  }
  async listHistory(tripId: string) {
    return this.history.filter((h) => h.tripId === tripId);
  }
}

class InMemoryTripRepo implements TripRepository {
  constructor(private readonly trip: TripRecord) {}
  async listAll() {
    return [this.trip];
  }
  async findById(id: string) {
    return id === this.trip.tripId ? this.trip : null;
  }
  async create(): Promise<TripRecord> {
    throw new Error('not used');
  }
  async update(): Promise<TripRecord | null> {
    return null;
  }
}

class InMemoryRouteRepo implements RouteRepository {
  constructor(private readonly route: RouteRecord) {}
  async listAll() {
    return [this.route];
  }
  async findById(id: string) {
    return id === this.route.routeId ? this.route : null;
  }
  async findByCode() {
    return null;
  }
  async create(): Promise<RouteRecord> {
    throw new Error('not used');
  }
  async update(): Promise<RouteRecord | null> {
    return null;
  }
}

const route04: RouteRecord = {
  routeId: 'route-04',
  code: 'R004',
  name: 'Srikakulam to AITAM',
  corridor: 'Srikakulam — K. Kotturu',
  origin: 'Srikakulam',
  destination: 'AITAM Campus',
  distanceKm: 42,
  estimatedDurationMin: 60,
  stops: [
    { id: 's1', name: 'Srikakulam', order: 1, distanceKmFromStart: 0, scheduledArrivalOffsetMin: 0, lat: 18.2949, lng: 83.8938 },
    { id: 's2', name: 'Narasannapeta', order: 2, distanceKmFromStart: 22, scheduledArrivalOffsetMin: 30, lat: 18.4151, lng: 84.0442 },
    { id: 's3', name: 'AITAM Campus', order: 3, distanceKmFromStart: 42, scheduledArrivalOffsetMin: 60, lat: 18.5651, lng: 84.1955 },
  ],
  status: 'active',
  createdAt: '',
  updatedAt: '',
};

const activeTrip: TripRecord = {
  tripId: 'trip-07',
  assignmentId: 'asgn-07',
  vehicleId: 'veh-07',
  routeId: 'route-04',
  driverUid: 'drv-1',
  inchargeUid: 'inc-1',
  shift: 'morning',
  serviceDate: '2026-12-22',
  status: 'in_progress',
  readinessConfirmed: true,
  currentStopOrder: 2,
  delayMinutes: 0,
  createdAt: '',
  updatedAt: '',
};

const actors: Record<string, InstitutionalUserRecord> = {
  'driver-token': {
    uid: 'drv-1',
    institutionalId: 'DRV001',
    authEmail: 'drv001@transitcore.campus.edu',
    displayName: 'Driver',
    role: 'driver',
    status: 'active',
    assignedVehicleId: 'veh-07',
    createdAt: '',
    updatedAt: '',
  },
  'incharge-token': {
    uid: 'inc-1',
    institutionalId: 'INC001',
    authEmail: 'inc001@transitcore.campus.edu',
    displayName: 'Incharge',
    role: 'incharge',
    status: 'active',
    assignedVehicleId: 'veh-07',
    createdAt: '',
    updatedAt: '',
  },
  'student-token': {
    uid: 'stu-1',
    institutionalId: 'STU001',
    authEmail: 'stu001@transitcore.campus.edu',
    displayName: 'Student',
    role: 'student',
    status: 'active',
    assignedVehicleId: 'veh-07',
    createdAt: '',
    updatedAt: '',
  },
  'student-other-token': {
    uid: 'stu-2', institutionalId: 'STU002', authEmail: 'stu002@transitcore.campus.edu',
    displayName: 'Other Student', role: 'student', status: 'active',
    assignedVehicleId: 'veh-08', createdAt: '', updatedAt: '',
  },
  'admin-token': {
    uid: 'adm-1', institutionalId: 'ADM001', authEmail: 'adm001@transitcore.campus.edu',
    displayName: 'Admin', role: 'admin', status: 'active',
    createdAt: '', updatedAt: '',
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

test('Dual GPS Haversine, accuracy-aware verification statuses, stale/offline handling, and RBAC', async () => {
  const nowMs = Date.now();
  const freshIso = new Date(nowMs).toISOString();
  const staleIso = new Date(nowMs - 60_000).toISOString();
  const offlineIso = new Date(nowMs - 300_000).toISOString();

  // Verify Haversine ~0m for identical points
  assert.equal(haversineDistanceMeters(18.4151, 84.0442, 18.4151, 84.0442), 0);

  // 1. DUAL_VERIFIED when within accuracy-aware threshold
  const dual = evaluateDualGpsStreams(
    'veh-07',
    'trip-07',
    { uid: 'drv-1', role: 'driver', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, speedKmh: 36, headingDeg: 45, capturedAt: freshIso, serverReceivedAt: freshIso },
    { uid: 'inc-1', role: 'incharge', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4153, longitude: 84.0444, accuracyMeters: 12, speedKmh: 35, headingDeg: 46, capturedAt: freshIso, serverReceivedAt: freshIso },
    route04,
    nowMs
  );
  assert.equal(dual.status, 'DUAL_VERIFIED');
  assert.equal(dual.etaStatus, 'insufficient_data');
  assert.equal(dual.etaMinutes, null);
  assert.equal(dual.routeProgressPct, null);

  // Synthetic geometry is confined to tests; it is not an approved AITAM route.
  const testRoute: RouteRecord = {
    ...route04,
    verifiedGeometry: {
      approvedBy: 'test-only', approvedAt: freshIso, source: 'synthetic-test-fixture',
      coordinates: [{ lat: 18.4151, lng: 84.0442 }, { lat: 18.4251, lng: 84.0442 }],
    },
  };
  const withGeometry = evaluateDualGpsStreams('veh-07', 'trip-07',
    dual.driverStream, dual.inchargeStream, testRoute, nowMs);
  assert.equal(withGeometry.etaStatus, 'available');
  assert.ok(withGeometry.etaMinutes! > 0);
  const wrongTrip = evaluateDualGpsStreams('veh-07', 'other-trip',
    dual.driverStream, dual.inchargeStream, testRoute, nowMs);
  assert.equal(wrongTrip.status, 'OFFLINE');
  assert.equal(wrongTrip.canonicalLocation, null);
  const sameIdentity = evaluateDualGpsStreams('veh-07', 'trip-07',
    dual.driverStream, { ...dual.inchargeStream!, uid: 'drv-1' }, testRoute, nowMs);
  assert.equal(sameIdentity.status, 'DRIVER_ONLY');
  const failover = evaluateDualGpsStreams('veh-07', 'trip-07',
    { ...dual.driverStream!, capturedAt: staleIso }, dual.inchargeStream, testRoute, nowMs);
  assert.equal(failover.status, 'INCHARGE_ONLY');
  assert.equal(failover.canonicalLocation?.source, 'incharge');

  // 2. GPS_MISMATCH when > threshold
  const mismatch = evaluateDualGpsStreams(
    'veh-07',
    'trip-07',
    { uid: 'drv-1', role: 'driver', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, speedKmh: 36, headingDeg: 45, capturedAt: freshIso, serverReceivedAt: freshIso },
    { uid: 'inc-1', role: 'incharge', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.45, longitude: 84.08, accuracyMeters: 12, speedKmh: 35, headingDeg: 46, capturedAt: freshIso, serverReceivedAt: freshIso },
    route04,
    nowMs
  );
  assert.equal(mismatch.status, 'GPS_MISMATCH');

  // 3. STALE_LOCATION & OFFLINE
  const stale = evaluateDualGpsStreams(
    'veh-07',
    'trip-07',
    { uid: 'drv-1', role: 'driver', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, speedKmh: 0, headingDeg: 0, capturedAt: staleIso, serverReceivedAt: staleIso },
    null,
    route04,
    nowMs
  );
  assert.equal(stale.status, 'STALE_LOCATION');
  assert.equal(stale.etaStatus, 'insufficient_data');

  const off = evaluateDualGpsStreams(
    'veh-07',
    'trip-07',
    { uid: 'drv-1', role: 'driver', vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, speedKmh: 0, headingDeg: 0, capturedAt: offlineIso, serverReceivedAt: offlineIso },
    null,
    route04,
    nowMs
  );
  assert.equal(off.status, 'OFFLINE');

  // 4. HTTP endpoints: Driver + Incharge upload, Student blocked from upload (403)
  const gpsRepo = new InMemoryGpsRepo();
  const service = new GpsVerificationService(
    gpsRepo,
    new InMemoryTripRepo(activeTrip),
    new InMemoryRouteRepo(route04)
  );
  const app = createApp({ gpsRouter: createGpsRoutes(new GpsController(service), fakeAuth) });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const stuPing = await fetch(`${base}/api/gps/ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer student-token' },
      body: JSON.stringify({ vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, capturedAt: freshIso }),
    });
    assert.equal(stuPing.status, 403);

    const drvPing = await fetch(`${base}/api/gps/ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer driver-token' },
      body: JSON.stringify({ vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4151, longitude: 84.0442, accuracyMeters: 10, speedKmh: 40, headingDeg: 60, capturedAt: freshIso, idempotencyKey: 'k1' }),
    });
    assert.equal(drvPing.status, 200);
    const dJson = (await drvPing.json()) as { data: { location: CanonicalBusLocation } };
    assert.equal(dJson.data.location.status, 'DRIVER_ONLY');

    const incPing = await fetch(`${base}/api/gps/ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer incharge-token' },
      body: JSON.stringify({ vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.4152, longitude: 84.0443, accuracyMeters: 12, speedKmh: 40, headingDeg: 60, capturedAt: freshIso, idempotencyKey: 'k2' }),
    });
    assert.equal(incPing.status, 200);
    const iJson = (await incPing.json()) as { data: { location: CanonicalBusLocation } };
    assert.equal(iJson.data.location.status, 'DUAL_VERIFIED');

    // Readers are scoped by current Firestore role and assignment.
    const authGet = (path: string, token: string) => fetch(`${base}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal((await authGet('/api/gps/vehicles/veh-07', 'student-token')).status, 200);
    assert.equal((await authGet('/api/gps/vehicles/veh-07', 'student-other-token')).status, 403);
    assert.equal((await authGet('/api/gps/vehicles/veh-07', 'driver-token')).status, 200);
    assert.equal((await authGet('/api/gps/vehicles/veh-07', 'incharge-token')).status, 200);
    assert.equal((await authGet('/api/gps/vehicles/veh-08', 'driver-token')).status, 403);
    assert.equal((await authGet('/api/gps/fleet', 'student-token')).status, 403);
    assert.equal((await authGet('/api/gps/fleet', 'driver-token')).status, 403);
    const fleetRes = await authGet('/api/gps/fleet', 'admin-token');
    assert.equal(fleetRes.status, 200);
    const fleetJson = (await fleetRes.json()) as { data: { locations: CanonicalBusLocation[] } };
    assert.equal(fleetJson.data.locations[0].vehicleId, 'veh-07');
    assert.equal((await authGet('/api/gps/vehicles/veh-07', 'invalid-token')).status, 401);
    assert.equal((await fetch(`${base}/api/gps/vehicles/veh-07`)).status, 401);

    // Older offline ping must not overwrite newer live coordinate
    const oldOfflineIso = new Date(nowMs - 120_000).toISOString();
    await fetch(`${base}/api/gps/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer driver-token' },
      body: JSON.stringify({
        pings: [{ vehicleId: 'veh-07', tripId: 'trip-07', latitude: 18.2949, longitude: 83.8938, accuracyMeters: 15, capturedAt: oldOfflineIso, idempotencyKey: 'k-old' }],
      }),
    });
    const afterSync = await gpsRepo.getCanonical('veh-07');
    assert.equal(afterSync?.driverStream?.latitude, 18.4151);

    // Stop tracking
    const stopRes = await fetch(`${base}/api/gps/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer driver-token' },
      body: JSON.stringify({ vehicleId: 'veh-07', tripId: 'trip-07' }),
    });
    assert.equal(stopRes.status, 200);
    const stoppedJson = (await stopRes.json()) as { data: { location: CanonicalBusLocation } };
    assert.equal(stoppedJson.data.location.status, 'INCHARGE_ONLY');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import { createApp } from '../src/app';
import { AnalyticsController } from '../src/controllers/analytics.controller';
import type { AuditLogRecord } from '../src/models/audit.model';
import type { InstitutionalUserRecord } from '../src/models/user.model';
import type { IAnalyticsRepository, OperationalDataset } from '../src/repositories/analytics.repository';
import type { IAuditRepository } from '../src/repositories/audit.repository';
import { createAnalyticsRoutes } from '../src/routes/analytics.routes';
import { AnalyticsService } from '../src/services/analytics.service';
import { GeminiService } from '../src/services/gemini.service';

class InMemoryAnalyticsRepo implements IAnalyticsRepository {
  public approvals: Array<Record<string, unknown>> = [];
  constructor(private readonly dataset: OperationalDataset) {}
  async loadDataset() {
    return this.dataset;
  }
  async recordRecoveryApproval(entry: {
    affectedVehicleId: string;
    replacementVehicleId: string;
    approvedByUid: string;
    notes?: string;
    approvedAt: string;
  }) {
    const id = `rec-${this.approvals.length + 1}`;
    this.approvals.push({ id, ...entry });
    return id;
  }
}

class InMemoryAuditRepo implements IAuditRepository {
  public logs: AuditLogRecord[] = [];
  async record(entry: Omit<AuditLogRecord, 'logId'>) {
    this.logs.push({ ...entry, logId: `log-${this.logs.length + 1}` });
  }
}

const today = new Date().toISOString().slice(0, 10);

const sampleDataset: OperationalDataset = {
  vehicles: [
    {
      vehicleId: 'veh-07',
      busNumber: 'Bus 07',
      registrationNumber: 'AP30TE0707',
      routeId: 'route-04',
      totalSeats: 70,
      studentSeats: 60,
      facultySeats: 10,
      status: 'active',
      readinessConfirmed: true,
      createdAt: '',
      updatedAt: '',
    },
    {
      vehicleId: 'veh-09',
      busNumber: 'Bus 09',
      registrationNumber: 'AP30TE0909',
      totalSeats: 70,
      studentSeats: 60,
      facultySeats: 10,
      status: 'available',
      readinessConfirmed: true,
      createdAt: '',
      updatedAt: '',
    },
  ],
  routes: [
    {
      routeId: 'route-04',
      code: 'R004',
      name: 'Srikakulam to AITAM',
      corridor: 'Srikakulam — K. Kotturu',
      origin: 'Srikakulam',
      destination: 'AITAM Campus',
      distanceKm: 42,
      estimatedDurationMin: 60,
      stops: [],
      status: 'active',
      createdAt: '',
      updatedAt: '',
    },
  ],
  trips: [
    {
      tripId: 'trip-1',
      assignmentId: 'asgn-1',
      vehicleId: 'veh-07',
      routeId: 'route-04',
      driverUid: 'drv-1',
      inchargeUid: 'inc-1',
      shift: 'morning',
      serviceDate: today,
      status: 'in_progress',
      readinessConfirmed: true,
      currentStopOrder: 2,
      delayMinutes: 3,
      createdAt: '',
      updatedAt: '',
    },
  ],
  attendance: [
    { id: 'att-1', vehicleId: 'veh-07', passengerType: 'student', method: 'qr', syncStatus: 'synced', boardedAt: today },
    { id: 'att-2', vehicleId: 'veh-07', passengerType: 'faculty', method: 'manual', syncStatus: 'pending_offline', boardedAt: today },
  ],
  incidents: [{ id: 'inc-1', vehicleId: 'veh-07', type: 'delay', severity: 'low', status: 'open', reportedAt: today }],
  maintenance: [],
  feedback: [{ id: 'fb-1', category: 'route', status: 'open', createdAt: today }],
  gpsStreams: [{ vehicleId: 'veh-07', state: 'dual_consistent', updatedAt: today }],
};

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
  'student-token': {
    uid: 'stu-1',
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

test('Analytics summary, insufficient-data forecast guard, Gemini PII-free prompt, exports, and recovery RBAC', async () => {
  let capturedPromptBody = '';
  const fakeFetch: typeof fetch = async (_url, init) => {
    capturedPromptBody = String(init?.body ?? '');
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: 'Bus 07 is operating on R004 with 100% dual GPS reliability.' }],
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const repo = new InMemoryAnalyticsRepo(sampleDataset);
  const auditRepo = new InMemoryAuditRepo();
  const gemini = new GeminiService('test-key-not-real', 'gemini-2.5-flash', fakeFetch, 12, 250);
  const service = new AnalyticsService(repo, gemini, auditRepo);
  const controller = new AnalyticsController(service);
  const app = createApp({ analyticsRouter: createAnalyticsRoutes(controller, fakeAuth) });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Summary + insufficient historical data guard (<5 service days)
    const sumRes = await fetch(`${base}/api/analytics/summary?period=daily`, {
      headers: { Authorization: 'Bearer admin-token' },
    });
    assert.equal(sumRes.status, 200);
    const sumJson = (await sumRes.json()) as { data: { summary: Record<string, any> } };
    assert.equal(sumJson.data.summary.attendanceAnalytics.totalBoardings, 2);
    assert.equal(sumJson.data.summary.demandForecast.available, false);

    // 2. AI Assistant returns evidence, freshness, and sends zero student PII
    const askRes = await fetch(`${base}/api/analytics/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ question: 'How is Bus 07 performing today?', period: 'daily' }),
    });
    assert.equal(askRes.status, 200);
    const askJson = (await askRes.json()) as { data: { insight: Record<string, any> } };
    assert.equal(askJson.data.insight.geminiStatus, 'ok');
    assert.ok(Array.isArray(askJson.data.insight.evidence));
    assert.ok(!capturedPromptBody.includes('STU001'));

    // 3. PDF and Excel exports work for admin
    const pdfRes = await fetch(`${base}/api/analytics/export?format=pdf&period=daily`, {
      headers: { Authorization: 'Bearer admin-token' },
    });
    assert.equal(pdfRes.status, 200);
    const pdfText = await pdfRes.text();
    assert.ok(pdfText.startsWith('%PDF-1.4'));

    const xlsRes = await fetch(`${base}/api/analytics/export?format=excel&period=daily`, {
      headers: { Authorization: 'Bearer admin-token' },
    });
    assert.equal(xlsRes.status, 200);
    const xlsText = await xlsRes.text();
    assert.ok(xlsText.includes('<Worksheet ss:Name="TransitCore Analytics">'));

    // 4. Student cannot export or approve recovery (403)
    const stuExport = await fetch(`${base}/api/analytics/export?format=pdf`, {
      headers: { Authorization: 'Bearer student-token' },
    });
    assert.equal(stuExport.status, 403);

    const stuApprove = await fetch(`${base}/api/analytics/recovery/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer student-token' },
      body: JSON.stringify({ affectedVehicleId: 'veh-07', replacementVehicleId: 'veh-09' }),
    });
    assert.equal(stuApprove.status, 403);

    // 5. Admin recovery recommendation + approval
    const recRes = await fetch(`${base}/api/analytics/recovery/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ affectedVehicleId: 'veh-07', affectedPassengers: 45 }),
    });
    assert.equal(recRes.status, 200);
    const recJson = (await recRes.json()) as { data: { recommendation: { candidates: Array<{ vehicleId: string; eligible: boolean }> } } };
    assert.equal(recJson.data.recommendation.candidates[0].eligible, true);

    const appRes = await fetch(`${base}/api/analytics/recovery/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ affectedVehicleId: 'veh-07', replacementVehicleId: 'veh-09' }),
    });
    assert.equal(appRes.status, 201);
    assert.equal(repo.approvals.length, 1);
    assert.equal(auditRepo.logs.length, 1);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

import type {
  AiInsightResponseDTO,
  AnalyticsDateRange,
  AnalyticsSummaryDTO,
  RecoveryCandidateDTO,
  RecoveryRecommendationDTO,
  ReportPeriod,
} from '../models/analytics.model';
import type { InstitutionalUserRecord } from '../models/user.model';
import {
  FirestoreAnalyticsRepository,
  type IAnalyticsRepository,
  type OperationalDataset,
} from '../repositories/analytics.repository';
import {
  FirestoreAuditRepository,
  type IAuditRepository,
} from '../repositories/audit.repository';
import { HttpError } from '../utils/appError';
import { GeminiService } from './gemini.service';

export function resolveDateRange(
  period: ReportPeriod = 'daily',
  customStart?: string,
  customEnd?: string
): AnalyticsDateRange {
  const now = new Date();
  const end = customEnd && /^\d{4}-\d{2}-\d{2}$/.test(customEnd) ? customEnd : now.toISOString().slice(0, 10);

  if (period === 'custom' && customStart && /^\d{4}-\d{2}-\d{2}$/.test(customStart)) {
    return { period, startDate: customStart, endDate: end };
  }

  const startDateObj = new Date(now);
  if (period === 'weekly') startDateObj.setUTCDate(startDateObj.getUTCDate() - 7);
  else if (period === 'monthly') startDateObj.setUTCDate(startDateObj.getUTCDate() - 30);

  return {
    period,
    startDate: startDateObj.toISOString().slice(0, 10),
    endDate: end,
  };
}

function inDateRange(isoOrDate: string | undefined, range: AnalyticsDateRange): boolean {
  if (!isoOrDate) return true;
  const datePart = isoOrDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return true;
  return datePart >= range.startDate && datePart <= range.endDate;
}

export class AnalyticsService {
  constructor(
    private readonly repo: IAnalyticsRepository = new FirestoreAnalyticsRepository(),
    private readonly gemini: GeminiService = new GeminiService(),
    private readonly auditRepo: IAuditRepository = new FirestoreAuditRepository()
  ) {}

  private scopeDataset(dataset: OperationalDataset, actor: InstitutionalUserRecord): OperationalDataset {
    if (actor.role === 'admin') return dataset;

    const assignedVehicleId = actor.assignedVehicleId;
    const trips = dataset.trips.filter((t) => {
      if (actor.role === 'driver') return t.driverUid === actor.uid || (assignedVehicleId && t.vehicleId === assignedVehicleId);
      if (actor.role === 'incharge') return t.inchargeUid === actor.uid || (assignedVehicleId && t.vehicleId === assignedVehicleId);
      return assignedVehicleId ? t.vehicleId === assignedVehicleId : false;
    });
    const vehicleIds = new Set(trips.map((t) => t.vehicleId));
    if (assignedVehicleId) vehicleIds.add(assignedVehicleId);

    return {
      vehicles: dataset.vehicles.filter((v) => vehicleIds.has(v.vehicleId)),
      routes: dataset.routes,
      trips,
      attendance: dataset.attendance.filter((a) => !a.vehicleId || vehicleIds.has(a.vehicleId)),
      incidents: dataset.incidents.filter((i) => !i.vehicleId || vehicleIds.has(i.vehicleId)),
      maintenance: dataset.maintenance.filter((m) => !m.vehicleId || vehicleIds.has(m.vehicleId)),
      feedback: actor.role === 'student' ? [] : dataset.feedback,
      gpsStreams: dataset.gpsStreams.filter((g) => !g.vehicleId || vehicleIds.has(g.vehicleId)),
    };
  }

  async getSummary(
    actor: InstitutionalUserRecord,
    period: ReportPeriod = 'daily',
    customStart?: string,
    customEnd?: string
  ): Promise<AnalyticsSummaryDTO> {
    const range = resolveDateRange(period, customStart, customEnd);
    const raw = await this.repo.loadDataset();
    const scoped = this.scopeDataset(raw, actor);

    const trips = scoped.trips.filter((t) => inDateRange(t.serviceDate, range));
    const attendance = scoped.attendance.filter((a) => inDateRange(a.boardedAt, range));
    const incidents = scoped.incidents.filter((i) => inDateRange(i.reportedAt, range));
    const maintenance = scoped.maintenance.filter((m) => inDateRange(m.reportedAt, range));
    const feedback = scoped.feedback.filter((f) => inDateRange(f.createdAt, range));

    const totalVehicles = scoped.vehicles.length;
    const active = scoped.vehicles.filter((v) => v.status === 'active').length;
    const available = scoped.vehicles.filter((v) => v.status === 'available').length;
    const maintenanceCount = scoped.vehicles.filter((v) => v.status === 'maintenance').length;
    const breakdown = scoped.vehicles.filter((v) => v.status === 'breakdown').length;
    const readinessConfirmedCount = scoped.vehicles.filter((v) => v.readinessConfirmed).length;

    const studentBoardings = attendance.filter((a) => a.passengerType === 'student').length;
    const facultyBoardings = attendance.filter((a) => a.passengerType === 'faculty').length;
    const qrBoardings = attendance.filter((a) => a.method === 'qr' || a.method === 'qr_preview').length;
    const manualBoardings = attendance.filter((a) => a.method === 'manual').length;
    const pendingOfflineSync = attendance.filter((a) => a.syncStatus === 'pending_offline').length;

    const dualConsistent = scoped.gpsStreams.filter((g) => g.state === 'dual_consistent').length;
    const singleSource = scoped.gpsStreams.filter((g) => g.state === 'single_source').length;
    const mismatch = scoped.gpsStreams.filter((g) => g.state === 'location_mismatch').length;
    const offline = scoped.gpsStreams.filter((g) => g.state === 'offline').length;
    const totalGps = scoped.gpsStreams.length;

    const completedTrips = trips.filter((t) => t.status === 'completed').length;
    const inProgressTrips = trips.filter((t) => t.status === 'in_progress').length;
    const delayedTrips = trips.filter((t) => (t.delayMinutes ?? 0) > 5).length;
    const avgDelay =
      trips.length > 0
        ? Math.round((trips.reduce((acc, t) => acc + (t.delayMinutes ?? 0), 0) / trips.length) * 10) / 10
        : 0;
    const onTimeRatePct =
      trips.length > 0 ? Math.round(((trips.length - delayedTrips) / trips.length) * 100) : 0;

    const byRoute = scoped.routes.map((r) => {
      const rTrips = trips.filter((t) => t.routeId === r.routeId);
      const rAvg =
        rTrips.length > 0
          ? Math.round((rTrips.reduce((acc, t) => acc + (t.delayMinutes ?? 0), 0) / rTrips.length) * 10) / 10
          : 0;
      return {
        routeId: r.routeId,
        code: r.code,
        name: r.name,
        tripCount: rTrips.length,
        avgDelayMinutes: rAvg,
      };
    });

    const openMaint = maintenance.filter((m) => m.status !== 'resolved');
    const criticalOpen = openMaint.filter((m) => m.severity === 'critical').length;
    const vehiclesAtRisk = Array.from(
      new Set(openMaint.map((m) => m.vehicleId).filter((v): v is string => Boolean(v)))
    );

    const byCategory: Record<string, number> = {};
    for (const f of feedback) {
      const cat = f.category || 'general';
      byCategory[cat] = (byCategory[cat] ?? 0) + 1;
    }

    // Historical forecasting guard: require >= 5 distinct service days
    const distinctServiceDays = new Set(
      trips.map((t) => t.serviceDate).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    );
    const demandForecast =
      distinctServiceDays.size >= 5 && attendance.length > 0
        ? {
            available: true,
            serviceDaysAnalyzed: distinctServiceDays.size,
            projectedDailyPassengers: Math.round(attendance.length / distinctServiceDays.size),
            trendDirection: 'stable' as const,
            confidenceNote: `Computed deterministically across ${distinctServiceDays.size} recorded service days.`,
          }
        : {
            available: false,
            serviceDaysAnalyzed: distinctServiceDays.size,
            reason: `Insufficient historical data (${distinctServiceDays.size}/5 minimum service days recorded).`,
          };

    return {
      roleScope: actor.role,
      reportingPeriod: range,
      dataFreshness: new Date().toISOString(),
      sourceCollections: [
        'vehicles',
        'routes',
        'trips',
        'attendance',
        'incidents',
        'maintenance',
        'feedback',
        'gpsStreams',
      ],
      recordCounts: {
        vehicles: scoped.vehicles.length,
        routes: scoped.routes.length,
        trips: trips.length,
        attendance: attendance.length,
        incidents: incidents.length,
        maintenance: maintenance.length,
        feedback: feedback.length,
        gpsStreams: totalGps,
      },
      fleetUtilization: {
        totalVehicles,
        active,
        available,
        maintenance: maintenanceCount,
        breakdown,
        readinessConfirmedCount,
        utilizationRatePct: totalVehicles > 0 ? Math.round((active / totalVehicles) * 100) : 0,
      },
      attendanceAnalytics: {
        totalBoardings: attendance.length,
        studentBoardings,
        facultyBoardings,
        qrBoardings,
        manualBoardings,
        pendingOfflineSync,
      },
      gpsReliability: {
        totalTrackedVehicles: totalGps,
        dualConsistent,
        singleSource,
        mismatch,
        offline,
        reliabilityRatePct: totalGps > 0 ? Math.round((dualConsistent / totalGps) * 100) : 0,
      },
      routePerformance: {
        totalTrips: trips.length,
        completedTrips,
        inProgressTrips,
        delayedTrips,
        onTimeRatePct,
        averageDelayMinutes: avgDelay,
        byRoute,
      },
      maintenanceRisk: {
        totalRecords: maintenance.length,
        openRecords: openMaint.length,
        criticalOpen,
        vehiclesAtRisk,
      },
      incidentAnalysis: {
        totalIncidents: incidents.length,
        openIncidents: incidents.filter((i) => i.status !== 'resolved').length,
        breakdowns: incidents.filter((i) => i.type === 'breakdown').length,
        delays: incidents.filter((i) => i.type === 'delay').length,
      },
      feedbackAnalysis: {
        totalFeedback: feedback.length,
        openFeedback: feedback.filter((f) => f.status !== 'resolved').length,
        byCategory,
      },
      demandForecast,
    };
  }

  async askAssistant(
    actor: InstitutionalUserRecord,
    question: string,
    period: ReportPeriod = 'daily',
    customStart?: string,
    customEnd?: string
  ): Promise<AiInsightResponseDTO> {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Question cannot be empty.');
    }

    const summary = await this.getSummary(actor, period, customStart, customEnd);
    // Anonymized aggregate payload — zero student PII sent to Gemini
    const anonymizedContext = {
      roleScope: summary.roleScope,
      reportingPeriod: summary.reportingPeriod,
      fleetUtilization: summary.fleetUtilization,
      attendanceCounts: summary.attendanceAnalytics,
      gpsReliability: summary.gpsReliability,
      routePerformance: summary.routePerformance,
      maintenanceRisk: {
        openRecords: summary.maintenanceRisk.openRecords,
        criticalOpen: summary.maintenanceRisk.criticalOpen,
      },
      incidentAnalysis: summary.incidentAnalysis,
      demandForecast: summary.demandForecast,
    };

    const cacheKey = `${actor.role}:${summary.reportingPeriod.period}:${summary.reportingPeriod.startDate}:${cleanQuestion.toLowerCase()}`;
    const aiResult = await this.gemini.generateInsight(
      actor.uid,
      cacheKey,
      'You are TransitCore Fleet Intelligence for AITAM. Answer concisely using ONLY the provided aggregate operational metrics. Never invent numbers or claim unavailable live data.',
      { question: cleanQuestion, metrics: anonymizedContext }
    );

    const evidence = [
      `Fleet: ${summary.fleetUtilization.active}/${summary.fleetUtilization.totalVehicles} active (${summary.fleetUtilization.utilizationRatePct}% utilization)`,
      `Attendance: ${summary.attendanceAnalytics.totalBoardings} boardings (${summary.attendanceAnalytics.pendingOfflineSync} offline pending)`,
      `GPS Reliability: ${summary.gpsReliability.dualConsistent}/${summary.gpsReliability.totalTrackedVehicles} dual-consistent (${summary.gpsReliability.reliabilityRatePct}%)`,
      `Trips: ${summary.routePerformance.totalTrips} tracked, ${summary.routePerformance.onTimeRatePct}% on-time, avg delay ${summary.routePerformance.averageDelayMinutes} min`,
      `Safety & Incidents: ${summary.maintenanceRisk.criticalOpen} critical maintenance, ${summary.incidentAnalysis.openIncidents} open incidents`,
    ];

    const fallbackAnswer =
      aiResult.text ??
      `Based on ${summary.reportingPeriod.period} Firestore records (${summary.reportingPeriod.startDate} to ${summary.reportingPeriod.endDate}): ${summary.fleetUtilization.active} of ${summary.fleetUtilization.totalVehicles} buses are active, ${summary.attendanceAnalytics.totalBoardings} boardings were recorded, on-time performance is ${summary.routePerformance.onTimeRatePct}%, and ${summary.incidentAnalysis.openIncidents} open incident(s) require attention.`;

    return {
      question: cleanQuestion,
      answer: fallbackAnswer,
      recommendations: [
        summary.maintenanceRisk.criticalOpen > 0
          ? `Resolve ${summary.maintenanceRisk.criticalOpen} critical maintenance block(s) before next shift dispatch.`
          : 'Pre-trip maintenance risk is currently clear across tracked vehicles.',
        summary.gpsReliability.mismatch > 0 || summary.gpsReliability.offline > 0
          ? `Audit ${summary.gpsReliability.mismatch} GPS mismatch and ${summary.gpsReliability.offline} offline stream(s).`
          : 'Dual-source GPS telemetry is consistent across active streams.',
      ],
      evidence,
      sourceRecords: [
        { collection: 'vehicles', count: summary.recordCounts.vehicles },
        { collection: 'trips', count: summary.recordCounts.trips },
        { collection: 'attendance', count: summary.recordCounts.attendance },
        { collection: 'incidents', count: summary.recordCounts.incidents },
        { collection: 'maintenance', count: summary.recordCounts.maintenance },
      ],
      reportingPeriod: summary.reportingPeriod,
      dataFreshness: summary.dataFreshness,
      geminiStatus: aiResult.status,
      cached: aiResult.cached,
    };
  }

  async recommendRecovery(
    actor: InstitutionalUserRecord,
    affectedVehicleId: string,
    affectedPassengers: number
  ): Promise<RecoveryRecommendationDTO> {
    if (actor.role !== 'admin') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Only Transport Administrators may screen recovery dispatches.');
    }

    const dataset = await this.repo.loadDataset();
    const affected = dataset.vehicles.find((v) => v.vehicleId === affectedVehicleId);
    const affectedBusNumber = affected?.busNumber ?? affectedVehicleId;

    const candidates: RecoveryCandidateDTO[] = dataset.vehicles
      .filter((v) => v.vehicleId !== affectedVehicleId)
      .map((v) => {
        const isAvailable = v.status === 'available';
        const isReady = v.readinessConfirmed;
        const hasCapacity = v.totalSeats >= affectedPassengers;
        const eligible = isAvailable && isReady && hasCapacity;

        let reason = 'Eligible: standby vehicle passed readiness and capacity checks.';
        if (!isReady) reason = 'Ineligible: pre-trip safety readiness is not confirmed.';
        else if (!isAvailable) reason = `Ineligible: current status is "${v.status}".`;
        else if (!hasCapacity) reason = `Ineligible: ${v.totalSeats} seats < ${affectedPassengers} passengers.`;

        return {
          vehicleId: v.vehicleId,
          busNumber: v.busNumber,
          registrationNumber: v.registrationNumber,
          totalSeats: v.totalSeats,
          status: v.status,
          readinessConfirmed: v.readinessConfirmed,
          eligible,
          reason,
        };
      });

    const eligibleCount = candidates.filter((c) => c.eligible).length;
    const aiResult = await this.gemini.generateInsight(
      actor.uid,
      `recovery:${affectedVehicleId}:${affectedPassengers}:${eligibleCount}`,
      'You are TransitCore Recovery Advisor. Summarize deterministic standby bus eligibility in 2 concise sentences without overriding safety rules.',
      { affectedBusNumber, affectedPassengers, candidates }
    );

    const aiSummary =
      aiResult.text ??
      (eligibleCount > 0
        ? `${eligibleCount} standby vehicle(s) passed deterministic readiness and ${affectedPassengers}-passenger capacity checks for ${affectedBusNumber}. Administrator approval is required to dispatch.`
        : `No standby vehicles currently meet both readiness and ${affectedPassengers}-passenger capacity requirements for ${affectedBusNumber}.`);

    return {
      affectedVehicleId,
      affectedBusNumber,
      affectedPassengers,
      candidates,
      aiSummary,
      geminiStatus: aiResult.status,
      requiresAdminApproval: true,
      dataFreshness: new Date().toISOString(),
    };
  }

  async approveRecovery(
    actor: InstitutionalUserRecord,
    affectedVehicleId: string,
    replacementVehicleId: string,
    notes?: string
  ): Promise<{ recoveryId: string; status: 'approved'; approvedAt: string }> {
    if (actor.role !== 'admin') {
      throw new HttpError(403, 'FORBIDDEN_ROLE', 'Only Transport Administrators may approve recovery dispatch.');
    }
    const approvedAt = new Date().toISOString();
    const recoveryId = await this.repo.recordRecoveryApproval({
      affectedVehicleId,
      replacementVehicleId,
      approvedByUid: actor.uid,
      notes,
      approvedAt,
    });
    await this.auditRepo.record({
      actorUid: actor.uid,
      actorRole: actor.role,
      action: 'APPROVE_RECOVERY_DISPATCH',
      resourceType: 'recovery',
      resourceId: recoveryId,
      metadata: { affectedVehicleId, replacementVehicleId },
      timestamp: approvedAt,
    });
    return { recoveryId, status: 'approved', approvedAt };
  }
}

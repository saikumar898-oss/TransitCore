import { getFirebaseClientAuth, isFirebaseConfigured } from '../config/firebase';
import { DEMO_ROUTES, DEMO_VEHICLES } from '../data/demoData';
import { apiClient, getApiBaseUrl, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface AnalyticsSummaryDTO {
  roleScope: string;
  reportingPeriod: { period: ReportPeriod; startDate: string; endDate: string };
  dataFreshness: string;
  sourceCollections: string[];
  recordCounts: {
    vehicles: number;
    routes: number;
    trips: number;
    attendance: number;
    incidents: number;
    maintenance: number;
    feedback: number;
    gpsStreams: number;
  };
  fleetUtilization: {
    totalVehicles: number;
    active: number;
    available: number;
    maintenance: number;
    breakdown: number;
    readinessConfirmedCount: number;
    utilizationRatePct: number;
  };
  attendanceAnalytics: {
    totalBoardings: number;
    studentBoardings: number;
    facultyBoardings: number;
    qrBoardings: number;
    manualBoardings: number;
    pendingOfflineSync: number;
  };
  gpsReliability: {
    totalTrackedVehicles: number;
    dualConsistent: number;
    singleSource: number;
    mismatch: number;
    offline: number;
    reliabilityRatePct: number;
  };
  routePerformance: {
    totalTrips: number;
    completedTrips: number;
    inProgressTrips: number;
    delayedTrips: number;
    onTimeRatePct: number;
    averageDelayMinutes: number;
    byRoute: Array<{
      routeId: string;
      code: string;
      name: string;
      tripCount: number;
      avgDelayMinutes: number;
    }>;
  };
  maintenanceRisk: {
    totalRecords: number;
    openRecords: number;
    criticalOpen: number;
    vehiclesAtRisk: string[];
  };
  incidentAnalysis: {
    totalIncidents: number;
    openIncidents: number;
    breakdowns: number;
    delays: number;
  };
  feedbackAnalysis: {
    totalFeedback: number;
    openFeedback: number;
    byCategory: Record<string, number>;
  };
  demandForecast: {
    available: boolean;
    reason?: string;
    serviceDaysAnalyzed: number;
    projectedDailyPassengers?: number;
    trendDirection?: 'increasing' | 'stable' | 'decreasing';
    confidenceNote?: string;
  };
}

export interface AiInsightResponseDTO {
  question: string;
  answer: string;
  recommendations: string[];
  evidence: string[];
  sourceRecords: Array<{ collection: string; count: number }>;
  reportingPeriod: { period: ReportPeriod; startDate: string; endDate: string };
  dataFreshness: string;
  geminiStatus: 'ok' | 'unconfigured' | 'rate_limited' | 'quota_exceeded' | 'unavailable';
  cached: boolean;
}

export interface RecoveryCandidateDTO {
  vehicleId: string;
  busNumber: string;
  registrationNumber: string;
  totalSeats: number;
  status: string;
  readinessConfirmed: boolean;
  eligible: boolean;
  reason: string;
}

export interface RecoveryRecommendationDTO {
  affectedVehicleId: string;
  affectedBusNumber: string;
  affectedPassengers: number;
  candidates: RecoveryCandidateDTO[];
  aiSummary: string;
  geminiStatus: 'ok' | 'unconfigured' | 'rate_limited' | 'quota_exceeded' | 'unavailable';
  requiresAdminApproval: true;
  dataFreshness: string;
}

function buildQuery(period: ReportPeriod, startDate?: string, endDate?: string): string {
  const params = new URLSearchParams({ period });
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  return params.toString();
}

function buildFallbackSummary(period: ReportPeriod, startDate?: string, endDate?: string): AnalyticsSummaryDTO {
  const today = new Date().toISOString().slice(0, 10);
  const active = DEMO_VEHICLES.filter((v) => v.status === 'active').length;
  const available = DEMO_VEHICLES.filter((v) => v.status === 'available').length;
  const maintenance = DEMO_VEHICLES.filter((v) => v.status === 'maintenance').length;
  return {
    roleScope: 'demo',
    reportingPeriod: {
      period,
      startDate: startDate || today,
      endDate: endDate || today,
    },
    dataFreshness: new Date().toISOString(),
    sourceCollections: ['demoData'],
    recordCounts: {
      vehicles: DEMO_VEHICLES.length,
      routes: DEMO_ROUTES.length,
      trips: 4,
      attendance: 48,
      incidents: 2,
      maintenance: 1,
      feedback: 2,
      gpsStreams: DEMO_VEHICLES.length,
    },
    fleetUtilization: {
      totalVehicles: DEMO_VEHICLES.length,
      active,
      available,
      maintenance,
      breakdown: 0,
      readinessConfirmedCount: DEMO_VEHICLES.filter((v) => v.readinessConfirmed).length,
      utilizationRatePct: Math.round((active / Math.max(1, DEMO_VEHICLES.length)) * 100),
    },
    attendanceAnalytics: {
      totalBoardings: 48,
      studentBoardings: 42,
      facultyBoardings: 6,
      qrBoardings: 44,
      manualBoardings: 4,
      pendingOfflineSync: 2,
    },
    gpsReliability: {
      totalTrackedVehicles: DEMO_VEHICLES.length,
      dualConsistent: 3,
      singleSource: 1,
      mismatch: 0,
      offline: 1,
      reliabilityRatePct: Math.round((3 / Math.max(1, DEMO_VEHICLES.length)) * 100),
    },
    routePerformance: {
      totalTrips: 4,
      completedTrips: 1,
      inProgressTrips: 2,
      delayedTrips: 1,
      onTimeRatePct: 75,
      averageDelayMinutes: 2.5,
      byRoute: DEMO_ROUTES.map((r, i) => ({
        routeId: r.id,
        code: r.code,
        name: r.name,
        tripCount: 1,
        avgDelayMinutes: i === 0 ? 3 : 1,
      })),
    },
    maintenanceRisk: {
      totalRecords: 1,
      openRecords: 1,
      criticalOpen: 0,
      vehiclesAtRisk: ['veh-12'],
    },
    incidentAnalysis: {
      totalIncidents: 2,
      openIncidents: 1,
      breakdowns: 0,
      delays: 2,
    },
    feedbackAnalysis: {
      totalFeedback: 2,
      openFeedback: 1,
      byCategory: { route: 1, timing: 1 },
    },
    demandForecast: {
      available: false,
      serviceDaysAnalyzed: 1,
      reason: 'Insufficient historical data (1/5 minimum service days recorded).',
    },
  };
}

function triggerBlobDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const analyticsService = {
  async getSummary(
    period: ReportPeriod = 'daily',
    startDate?: string,
    endDate?: string
  ): Promise<AnalyticsSummaryDTO> {
    if (isMockApiEnabled()) {
      return buildFallbackSummary(period, startDate, endDate);
    }
    const qs = buildQuery(period, startDate, endDate);
    const res = await apiClient.get<{ status: string; data: { summary: AnalyticsSummaryDTO } }>(
      `${API_ENDPOINTS.analytics.summary}?${qs}`
    );
    return res.data.summary;
  },

  async askAssistant(
    question: string,
    period: ReportPeriod = 'daily',
    startDate?: string,
    endDate?: string
  ): Promise<AiInsightResponseDTO> {
    if (isMockApiEnabled()) {
      const summary = buildFallbackSummary(period, startDate, endDate);
      return {
        question,
        answer:
          'Demo mode is active. Connect Firebase & backend Gemini API (VITE_USE_MOCK_API=false) for live Firestore-backed AI insights.',
        recommendations: [
          'Verify Bus 12 maintenance clearance before next shift.',
          'Sync 2 pending offline attendance records.',
        ],
        evidence: [
          `Fleet: ${summary.fleetUtilization.active}/${summary.fleetUtilization.totalVehicles} active`,
          `Attendance: ${summary.attendanceAnalytics.totalBoardings} boardings`,
        ],
        sourceRecords: [{ collection: 'demoData', count: summary.recordCounts.vehicles }],
        reportingPeriod: summary.reportingPeriod,
        dataFreshness: summary.dataFreshness,
        geminiStatus: 'unconfigured',
        cached: false,
      };
    }

    const res = await apiClient.post<{ status: string; data: { insight: AiInsightResponseDTO } }>(
      API_ENDPOINTS.analytics.ask,
      { question, period, startDate, endDate }
    );
    return res.data.insight;
  },

  async exportReport(
    format: 'pdf' | 'excel' | 'csv',
    period: ReportPeriod = 'daily',
    startDate?: string,
    endDate?: string
  ): Promise<void> {
    if (isMockApiEnabled()) {
      const summary = buildFallbackSummary(period, startDate, endDate);
      const ext = format === 'excel' ? 'xls' : format;
      if (format === 'excel') {
        const xml = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="TransitCore"><Table><Row><Cell><Data ss:Type="String">Metric</Data></Cell><Cell><Data ss:Type="String">Value</Data></Cell></Row><Row><Cell><Data ss:Type="String">Active Vehicles</Data></Cell><Cell><Data ss:Type="String">${summary.fleetUtilization.active}/${summary.fleetUtilization.totalVehicles}</Data></Cell></Row><Row><Cell><Data ss:Type="String">Total Boardings</Data></Cell><Cell><Data ss:Type="String">${summary.attendanceAnalytics.totalBoardings}</Data></Cell></Row></Table></Worksheet></Workbook>`;
        triggerBlobDownload(`transitcore-${period}-report.${ext}`, new Blob([xml], { type: 'application/vnd.ms-excel' }));
        return;
      }
      const csv = `Metric,Value\nPeriod,${period}\nActive Vehicles,${summary.fleetUtilization.active}/${summary.fleetUtilization.totalVehicles}\nTotal Boardings,${summary.attendanceAnalytics.totalBoardings}\n`;
      triggerBlobDownload(`transitcore-${period}-report.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      return;
    }

    const qs = `${buildQuery(period, startDate, endDate)}&format=${encodeURIComponent(format)}`;
    const token = isFirebaseConfigured() ? await getFirebaseClientAuth().currentUser?.getIdToken() : undefined;
    const response = await fetch(`${getApiBaseUrl()}${API_ENDPOINTS.analytics.export}?${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      throw new Error(`Export failed with HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const ext = format === 'excel' ? 'xls' : format;
    triggerBlobDownload(`transitcore-${period}-report.${ext}`, blob);
  },

  async recommendRecovery(
    affectedVehicleId: string,
    affectedPassengers: number
  ): Promise<RecoveryRecommendationDTO> {
    if (isMockApiEnabled()) {
      const candidates = DEMO_VEHICLES.filter((v) => v.id !== affectedVehicleId).map((v) => {
        const eligible = v.status === 'available' && v.readinessConfirmed && v.totalSeats >= affectedPassengers;
        return {
          vehicleId: v.id,
          busNumber: v.busNumber,
          registrationNumber: v.registrationNumber,
          totalSeats: v.totalSeats,
          status: v.status,
          readinessConfirmed: v.readinessConfirmed,
          eligible,
          reason: eligible ? 'Eligible standby vehicle (Demo)' : `Ineligible: status=${v.status}`,
        };
      });
      return {
        affectedVehicleId,
        affectedBusNumber: DEMO_VEHICLES.find((v) => v.id === affectedVehicleId)?.busNumber ?? affectedVehicleId,
        affectedPassengers,
        candidates,
        aiSummary: 'Demo screening complete. Connect live backend & Gemini API for Firestore-backed recovery recommendations.',
        geminiStatus: 'unconfigured',
        requiresAdminApproval: true,
        dataFreshness: new Date().toISOString(),
      };
    }

    const res = await apiClient.post<{
      status: string;
      data: { recommendation: RecoveryRecommendationDTO };
    }>(API_ENDPOINTS.analytics.recoveryRecommend, { affectedVehicleId, affectedPassengers });
    return res.data.recommendation;
  },

  async approveRecovery(
    affectedVehicleId: string,
    replacementVehicleId: string,
    notes?: string
  ): Promise<{ recoveryId: string; status: 'approved'; approvedAt: string }> {
    if (isMockApiEnabled()) {
      return {
        recoveryId: `demo-rec-${Date.now()}`,
        status: 'approved',
        approvedAt: new Date().toISOString(),
      };
    }
    const res = await apiClient.post<{
      status: string;
      data: { approval: { recoveryId: string; status: 'approved'; approvedAt: string } };
    }>(API_ENDPOINTS.analytics.recoveryApprove, {
      affectedVehicleId,
      replacementVehicleId,
      notes,
    });
    return res.data.approval;
  },
};

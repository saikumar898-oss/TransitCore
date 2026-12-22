export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface AnalyticsDateRange {
  period: ReportPeriod;
  startDate: string;
  endDate: string;
}

export interface DemandForecastResult {
  available: boolean;
  reason?: string;
  serviceDaysAnalyzed: number;
  projectedDailyPassengers?: number;
  trendDirection?: 'increasing' | 'stable' | 'decreasing';
  confidenceNote?: string;
}

export interface AnalyticsSummaryDTO {
  roleScope: string;
  reportingPeriod: AnalyticsDateRange;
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
  demandForecast: DemandForecastResult;
}

export interface AiInsightResponseDTO {
  question: string;
  answer: string;
  recommendations: string[];
  evidence: string[];
  sourceRecords: Array<{ collection: string; count: number }>;
  reportingPeriod: AnalyticsDateRange;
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

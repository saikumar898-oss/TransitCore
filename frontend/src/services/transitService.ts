import {
  DEMO_ROUTES,
  DEMO_USERS,
  DEMO_VEHICLES,
  INITIAL_DEMO_ATTENDANCE,
  INITIAL_DEMO_FEEDBACK,
  INITIAL_DEMO_GPS,
  INITIAL_DEMO_INCIDENTS,
  INITIAL_DEMO_INSPECTION,
  INITIAL_DEMO_MAINTENANCE,
  INITIAL_DEMO_NOTIFICATIONS,
  INITIAL_DEMO_SETTINGS,
  INITIAL_DEMO_TRIPS,
} from '../data/demoData';
import type {
  DemoAttendanceRecord,
  DemoFeedback,
  DemoIncident,
  DemoInspectionItem,
  DemoMaintenanceRecord,
  DemoNotification,
  DemoRoute,
  DemoSystemSettings,
  DemoTrip,
  DemoUser,
  DemoVehicle,
  DemoVehicleGPS,
  GPSTrackingState,
} from '../types/domain';
import { apiClient, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';

export interface BoardingPayload {
  tripId: string;
  vehicleId: string;
  passengerId: string;
  passengerName: string;
  passengerType: 'student' | 'faculty';
  method: 'qr_scan' | 'qr_preview' | 'manual';
  reason?: string;
}

export interface RecoveryEvaluationRequest {
  affectedVehicleId: string;
  passengerCount: number;
}

export interface RecoveryCandidateDTO {
  vehicle: DemoVehicle;
  eligible: boolean;
  reason: string;
}

/**
 * Centralized domain service layer.
 * Uses typed mock data while `VITE_USE_MOCK_API` is enabled, and routes directly
 * to the backend REST endpoints once `VITE_USE_MOCK_API=false`.
 */
export const transitService = {
  async getUsers(): Promise<DemoUser[]> {
    if (isMockApiEnabled()) return Object.values(DEMO_USERS).map((u) => ({ ...u }));
    return apiClient.get<DemoUser[]>(API_ENDPOINTS.users.list);
  },

  async getVehicles(): Promise<DemoVehicle[]> {
    if (isMockApiEnabled()) return DEMO_VEHICLES.map((v) => ({ ...v }));
    return apiClient.get<DemoVehicle[]>(API_ENDPOINTS.vehicles.list);
  },

  async getRoutes(): Promise<DemoRoute[]> {
    if (isMockApiEnabled()) return DEMO_ROUTES.map((r) => ({ ...r, stops: r.stops.map((s) => ({ ...s })) }));
    return apiClient.get<DemoRoute[]>(API_ENDPOINTS.routes.list);
  },

  async getTrips(): Promise<DemoTrip[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_TRIPS.map((t) => ({ ...t }));
    return apiClient.get<DemoTrip[]>(API_ENDPOINTS.trips.list);
  },

  async updateTripStatus(tripId: string, status: DemoTrip['status']): Promise<DemoTrip> {
    if (isMockApiEnabled()) {
      const trip = INITIAL_DEMO_TRIPS.find((t) => t.id === tripId);
      if (!trip) throw new Error(`Trip ${tripId} not found.`);
      return { ...trip, status };
    }
    return apiClient.patch<DemoTrip>(API_ENDPOINTS.trips.status(tripId), { status });
  },

  async getGpsStreams(): Promise<DemoVehicleGPS[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_GPS.map((g) => ({ ...g }));
    return apiClient.get<DemoVehicleGPS[]>(API_ENDPOINTS.gps.streams);
  },

  async updateGpsState(vehicleId: string, state: GPSTrackingState): Promise<DemoVehicleGPS> {
    if (isMockApiEnabled()) {
      const existing = INITIAL_DEMO_GPS.find((g) => g.vehicleId === vehicleId);
      if (!existing) throw new Error(`GPS stream for ${vehicleId} not found.`);
      return { ...existing, state };
    }
    return apiClient.patch<DemoVehicleGPS>(API_ENDPOINTS.gps.byVehicle(vehicleId), { state });
  },

  async getAttendance(): Promise<DemoAttendanceRecord[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_ATTENDANCE.map((a) => ({ ...a }));
    return apiClient.get<DemoAttendanceRecord[]>(API_ENDPOINTS.attendance.list);
  },

  async recordBoarding(payload: BoardingPayload): Promise<DemoAttendanceRecord> {
    if (isMockApiEnabled()) {
      return {
        id: `att-${Date.now()}`,
        ...payload,
        boardedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        syncStatus: 'synced',
      };
    }
    return apiClient.post<DemoAttendanceRecord>(API_ENDPOINTS.attendance.boarding, payload);
  },

  async syncOfflineAttendance(records: DemoAttendanceRecord[]): Promise<{ syncedCount: number }> {
    if (isMockApiEnabled()) {
      return { syncedCount: records.length };
    }
    return apiClient.post<{ syncedCount: number }>(API_ENDPOINTS.attendance.syncOffline, { records });
  },

  async getInspectionChecklist(vehicleId: string): Promise<DemoInspectionItem[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_INSPECTION.map((item) => ({ ...item }));
    return apiClient.get<DemoInspectionItem[]>(API_ENDPOINTS.vehicles.inspection(vehicleId));
  },

  async getMaintenanceRecords(): Promise<DemoMaintenanceRecord[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_MAINTENANCE.map((m) => ({ ...m }));
    return apiClient.get<DemoMaintenanceRecord[]>(API_ENDPOINTS.maintenance.list);
  },

  async createMaintenanceRecord(
    payload: Omit<DemoMaintenanceRecord, 'id' | 'reportedAt' | 'status'>
  ): Promise<DemoMaintenanceRecord> {
    if (isMockApiEnabled()) {
      return {
        ...payload,
        id: `mnt-${Date.now()}`,
        reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'open',
      };
    }
    return apiClient.post<DemoMaintenanceRecord>(API_ENDPOINTS.maintenance.list, payload);
  },

  async updateMaintenanceStatus(
    recordId: string,
    status: DemoMaintenanceRecord['status']
  ): Promise<DemoMaintenanceRecord> {
    if (isMockApiEnabled()) {
      const existing = INITIAL_DEMO_MAINTENANCE.find((m) => m.id === recordId);
      if (!existing) throw new Error(`Maintenance record ${recordId} not found.`);
      return { ...existing, status };
    }
    return apiClient.patch<DemoMaintenanceRecord>(API_ENDPOINTS.maintenance.byId(recordId), {
      status,
    });
  },

  async getIncidents(): Promise<DemoIncident[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_INCIDENTS.map((i) => ({ ...i }));
    return apiClient.get<DemoIncident[]>(API_ENDPOINTS.incidents.list);
  },

  async createIncident(
    payload: Omit<DemoIncident, 'id' | 'reportedAt' | 'status'>
  ): Promise<DemoIncident> {
    if (isMockApiEnabled()) {
      return {
        ...payload,
        id: `inc-${Date.now()}`,
        reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'open',
      };
    }
    return apiClient.post<DemoIncident>(API_ENDPOINTS.incidents.list, payload);
  },

  async updateIncidentStatus(
    incidentId: string,
    status: DemoIncident['status']
  ): Promise<DemoIncident> {
    if (isMockApiEnabled()) {
      const existing = INITIAL_DEMO_INCIDENTS.find((i) => i.id === incidentId);
      if (!existing) throw new Error(`Incident ${incidentId} not found.`);
      return { ...existing, status };
    }
    return apiClient.patch<DemoIncident>(API_ENDPOINTS.incidents.byId(incidentId), { status });
  },

  async getNotifications(): Promise<DemoNotification[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_NOTIFICATIONS.map((n) => ({ ...n }));
    return apiClient.get<DemoNotification[]>(API_ENDPOINTS.notifications.list);
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isMockApiEnabled()) return;
    await apiClient.patch<void>(API_ENDPOINTS.notifications.markRead(id));
  },

  async broadcastNotification(
    payload: Omit<DemoNotification, 'id' | 'timestamp' | 'read'>
  ): Promise<DemoNotification> {
    if (isMockApiEnabled()) {
      return {
        ...payload,
        id: `not-${Date.now()}`,
        timestamp: 'Just now',
        read: false,
      };
    }
    return apiClient.post<DemoNotification>(API_ENDPOINTS.notifications.broadcast, payload);
  },

  async getFeedback(): Promise<DemoFeedback[]> {
    if (isMockApiEnabled()) return INITIAL_DEMO_FEEDBACK.map((f) => ({ ...f }));
    return apiClient.get<DemoFeedback[]>(API_ENDPOINTS.feedback.list);
  },

  async submitFeedback(
    payload: Omit<DemoFeedback, 'id' | 'submittedAt' | 'status'>
  ): Promise<DemoFeedback> {
    if (isMockApiEnabled()) {
      return {
        ...payload,
        id: `fb-${Date.now()}`,
        submittedAt: new Date().toLocaleDateString(),
        status: 'submitted',
      };
    }
    return apiClient.post<DemoFeedback>(API_ENDPOINTS.feedback.list, payload);
  },

  async getSystemSettings(): Promise<DemoSystemSettings> {
    if (isMockApiEnabled()) return { ...INITIAL_DEMO_SETTINGS };
    return apiClient.get<DemoSystemSettings>(API_ENDPOINTS.settings.system);
  },

  async updateSystemSettings(patch: Partial<DemoSystemSettings>): Promise<DemoSystemSettings> {
    if (isMockApiEnabled()) return { ...INITIAL_DEMO_SETTINGS, ...patch };
    return apiClient.patch<DemoSystemSettings>(API_ENDPOINTS.settings.system, patch);
  },
};

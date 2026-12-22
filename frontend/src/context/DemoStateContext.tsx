import React, { createContext, useContext, useState } from 'react';
import {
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
import { evaluateVehicleReadiness } from '../utils/readiness';
import type { VehicleReadinessResult } from '../utils/readiness';
import type {
  DemoAttendanceRecord,
  DemoFeedback,
  DemoIncident,
  DemoInspectionItem,
  DemoMaintenanceRecord,
  DemoNotification,
  DemoSystemSettings,
  DemoTrip,
  DemoVehicleGPS,
  GPSTrackingState,
} from '../types/domain';

interface DemoStateContextValue {
  trips: DemoTrip[];
  gpsRecords: DemoVehicleGPS[];
  attendance: DemoAttendanceRecord[];
  bus07Inspection: DemoInspectionItem[];
  maintenanceRecords: DemoMaintenanceRecord[];
  incidents: DemoIncident[];
  notifications: DemoNotification[];
  feedbackList: DemoFeedback[];
  systemSettings: DemoSystemSettings;
  offlineQueueMode: boolean;
  setOfflineQueueMode: (enabled: boolean) => void;
  updateInspectionItem: (itemId: string, status: DemoInspectionItem['status']) => void;
  updateTripStatus: (tripId: string, status: DemoTrip['status']) => void;
  setVehicleGPSState: (vehicleId: string, state: GPSTrackingState) => void;
  recordDemoBoarding: (
    passengerId: string,
    passengerName: string,
    passengerType: 'student' | 'faculty',
    method: 'qr_scan' | 'qr_preview' | 'manual',
    reason?: string
  ) => { ok: boolean; message: string };
  syncPendingOfflineRecords: () => number;
  addDemoIncident: (incident: Omit<DemoIncident, 'id' | 'reportedAt' | 'status'>) => void;
  updateIncidentStatus: (incidentId: string, status: DemoIncident['status']) => void;
  addDemoMaintenance: (record: Omit<DemoMaintenanceRecord, 'id' | 'reportedAt' | 'status'>) => void;
  updateMaintenanceStatus: (recordId: string, status: DemoMaintenanceRecord['status']) => void;
  markNotificationRead: (id: string) => void;
  addBroadcastNotification: (notification: Omit<DemoNotification, 'id' | 'timestamp' | 'read'>) => void;
  addFeedback: (feedback: Omit<DemoFeedback, 'id' | 'submittedAt' | 'status'>) => void;
  updateSystemSettings: (patch: Partial<DemoSystemSettings>) => void;
  getVehicleReadiness: (vehicleId: string) => VehicleReadinessResult;
}

let demoIdCounter = 0;
function generateDemoId(prefix: string): string {
  demoIdCounter += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${demoIdCounter}`;
}

const DemoStateContext = createContext<DemoStateContextValue | undefined>(undefined);

export const DemoStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trips, setTrips] = useState<DemoTrip[]>(INITIAL_DEMO_TRIPS);
  const [gpsRecords, setGpsRecords] = useState<DemoVehicleGPS[]>(INITIAL_DEMO_GPS);
  const [attendance, setAttendance] = useState<DemoAttendanceRecord[]>(INITIAL_DEMO_ATTENDANCE);
  const [bus07Inspection, setBus07Inspection] = useState<DemoInspectionItem[]>(INITIAL_DEMO_INSPECTION);
  const [maintenanceRecords, setMaintenanceRecords] = useState<DemoMaintenanceRecord[]>(INITIAL_DEMO_MAINTENANCE);
  const [incidents, setIncidents] = useState<DemoIncident[]>(INITIAL_DEMO_INCIDENTS);
  const [notifications, setNotifications] = useState<DemoNotification[]>(INITIAL_DEMO_NOTIFICATIONS);
  const [feedbackList, setFeedbackList] = useState<DemoFeedback[]>(INITIAL_DEMO_FEEDBACK);
  const [systemSettings, setSystemSettings] = useState<DemoSystemSettings>(INITIAL_DEMO_SETTINGS);
  const [offlineQueueMode, setOfflineQueueMode] = useState(false);

  const updateInspectionItem = (itemId: string, status: DemoInspectionItem['status']) => {
    setBus07Inspection((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status } : item))
    );
  };

  const updateTripStatus = (tripId: string, status: DemoTrip['status']) => {
    setTrips((prev) => prev.map((t) => (t.id === tripId ? { ...t, status } : t)));
  };

  const setVehicleGPSState = (vehicleId: string, state: GPSTrackingState) => {
    setGpsRecords((prev) =>
      prev.map((g) => {
        if (g.vehicleId !== vehicleId) return g;
        return {
          ...g,
          state,
          driverStream: {
            ...g.driverStream,
            isFresh: state === 'dual_consistent' || state === 'single_source' || state === 'location_mismatch',
            connectivity: state === 'offline' ? 'offline' : 'online',
          },
          inchargeStream: {
            ...g.inchargeStream,
            isFresh: state === 'dual_consistent' || state === 'location_mismatch',
            connectivity: state === 'offline' || state === 'single_source' ? 'offline' : 'online',
          },
        };
      })
    );
  };

  const recordDemoBoarding = (
    passengerId: string,
    passengerName: string,
    passengerType: 'student' | 'faculty',
    method: 'qr_scan' | 'qr_preview' | 'manual',
    reason?: string
  ): { ok: boolean; message: string } => {
    const trip = trips.find((t) => t.id === 'trip-07-am');
    if (!trip) return { ok: false, message: 'Active trip not found.' };
    const vehicle = DEMO_VEHICLES.find((v) => v.id === trip.vehicleId);
    const studentCap = vehicle?.studentSeats ?? 60;
    const facultyCap = vehicle?.facultySeats ?? 10;

    const duplicate = attendance.some(
      (a) => a.tripId === trip.id && a.passengerId === passengerId
    );
    if (duplicate) {
      return {
        ok: false,
        message: `${passengerName} is already marked boarded on ${vehicle?.busNumber ?? 'this bus'}.`,
      };
    }

    if (passengerType === 'student' && trip.occupiedStudentSeats >= studentCap) {
      return {
        ok: false,
        message: `Student seat capacity (${studentCap}/${studentCap}) reached on ${vehicle?.busNumber ?? 'this bus'}.`,
      };
    }
    if (passengerType === 'faculty' && trip.occupiedFacultySeats >= facultyCap) {
      return {
        ok: false,
        message: `Faculty seat capacity (${facultyCap}/${facultyCap}) reached on ${vehicle?.busNumber ?? 'this bus'}.`,
      };
    }

    const newRecord: DemoAttendanceRecord = {
      id: generateDemoId('att'),
      tripId: trip.id,
      vehicleId: trip.vehicleId,
      passengerId,
      passengerName,
      passengerType,
      method,
      reason,
      boardedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      syncStatus: offlineQueueMode ? 'pending_offline' : 'synced',
    };

    setAttendance((prev) => [newRecord, ...prev]);
    setTrips((prev) =>
      prev.map((t) =>
        t.id === 'trip-07-am'
          ? {
              ...t,
              occupiedStudentSeats:
                passengerType === 'student' ? t.occupiedStudentSeats + 1 : t.occupiedStudentSeats,
              occupiedFacultySeats:
                passengerType === 'faculty' ? t.occupiedFacultySeats + 1 : t.occupiedFacultySeats,
            }
          : t
      )
    );

    return {
      ok: true,
      message: offlineQueueMode
        ? `${passengerName} queued locally (Demo Offline Queue).`
        : `${passengerName} marked boarded (Demo).`,
    };
  };

  const syncPendingOfflineRecords = (): number => {
    const pendingCount = attendance.filter((a) => a.syncStatus === 'pending_offline').length;
    if (pendingCount > 0) {
      setAttendance((prev) => prev.map((a) => ({ ...a, syncStatus: 'synced' })));
    }
    return pendingCount;
  };

  const addDemoIncident = (incident: Omit<DemoIncident, 'id' | 'reportedAt' | 'status'>) => {
    const created: DemoIncident = {
      ...incident,
      id: generateDemoId('inc'),
      reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'open',
    };
    setIncidents((prev) => [created, ...prev]);
  };

  const updateIncidentStatus = (incidentId: string, status: DemoIncident['status']) => {
    setIncidents((prev) => prev.map((i) => (i.id === incidentId ? { ...i, status } : i)));
  };

  const addDemoMaintenance = (record: Omit<DemoMaintenanceRecord, 'id' | 'reportedAt' | 'status'>) => {
    const created: DemoMaintenanceRecord = {
      ...record,
      id: generateDemoId('mnt'),
      reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'open',
    };
    setMaintenanceRecords((prev) => [created, ...prev]);
  };

  const updateMaintenanceStatus = (recordId: string, status: DemoMaintenanceRecord['status']) => {
    setMaintenanceRecords((prev) =>
      prev.map((m) => (m.id === recordId ? { ...m, status } : m))
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const addBroadcastNotification = (
    notification: Omit<DemoNotification, 'id' | 'timestamp' | 'read'>
  ) => {
    const created: DemoNotification = {
      ...notification,
      id: generateDemoId('not'),
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [created, ...prev]);
  };

  const addFeedback = (feedback: Omit<DemoFeedback, 'id' | 'submittedAt' | 'status'>) => {
    const created: DemoFeedback = {
      ...feedback,
      id: generateDemoId('fb'),
      submittedAt: new Date().toLocaleDateString(),
      status: 'submitted',
    };
    setFeedbackList((prev) => [created, ...prev]);
  };

  const updateSystemSettings = (patch: Partial<DemoSystemSettings>) => {
    setSystemSettings((prev) => ({ ...prev, ...patch }));
  };

  const getVehicleReadiness = (vehicleId: string): VehicleReadinessResult => {
    const vehicle = DEMO_VEHICLES.find((v) => v.id === vehicleId);
    if (!vehicle) {
      return { ready: false, reason: 'Vehicle record not found.' };
    }
    return evaluateVehicleReadiness(
      vehicle,
      bus07Inspection,
      maintenanceRecords,
      systemSettings.enforcePreTripInspectionGate
    );
  };

  return (
    <DemoStateContext.Provider
      value={{
        trips,
        gpsRecords,
        attendance,
        bus07Inspection,
        maintenanceRecords,
        incidents,
        notifications,
        feedbackList,
        systemSettings,
        offlineQueueMode,
        setOfflineQueueMode,
        updateInspectionItem,
        updateTripStatus,
        setVehicleGPSState,
        recordDemoBoarding,
        syncPendingOfflineRecords,
        addDemoIncident,
        updateIncidentStatus,
        addDemoMaintenance,
        updateMaintenanceStatus,
        markNotificationRead,
        addBroadcastNotification,
        addFeedback,
        updateSystemSettings,
        getVehicleReadiness,
      }}
    >
      {children}
    </DemoStateContext.Provider>
  );
};

export function useDemoState(): DemoStateContextValue {
  const ctx = useContext(DemoStateContext);
  if (!ctx) {
    throw new Error('useDemoState must be used within a DemoStateProvider');
  }
  return ctx;
}

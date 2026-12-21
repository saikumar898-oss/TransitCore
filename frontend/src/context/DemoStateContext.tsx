import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_DEMO_ATTENDANCE,
  INITIAL_DEMO_GPS,
  INITIAL_DEMO_INCIDENTS,
  INITIAL_DEMO_INSPECTION,
  INITIAL_DEMO_MAINTENANCE,
  INITIAL_DEMO_NOTIFICATIONS,
  INITIAL_DEMO_TRIPS,
} from '../data/demoData';
import type {
  DemoAttendanceRecord,
  DemoIncident,
  DemoInspectionItem,
  DemoMaintenanceRecord,
  DemoNotification,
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
  offlineQueueMode: boolean;
  setOfflineQueueMode: (enabled: boolean) => void;
  updateInspectionItem: (itemId: string, status: DemoInspectionItem['status']) => void;
  updateTripStatus: (tripId: string, status: DemoTrip['status']) => void;
  setVehicleGPSState: (vehicleId: string, state: GPSTrackingState) => void;
  recordDemoBoarding: (
    passengerId: string,
    passengerName: string,
    passengerType: 'student' | 'faculty',
    method: 'qr_preview' | 'manual',
    reason?: string
  ) => { ok: boolean; message: string };
  syncPendingOfflineRecords: () => number;
  addDemoIncident: (incident: Omit<DemoIncident, 'id' | 'reportedAt' | 'status'>) => void;
  updateIncidentStatus: (incidentId: string, status: DemoIncident['status']) => void;
  addDemoMaintenance: (record: Omit<DemoMaintenanceRecord, 'id' | 'reportedAt' | 'status'>) => void;
  markNotificationRead: (id: string) => void;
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
    method: 'qr_preview' | 'manual',
    reason?: string
  ): { ok: boolean; message: string } => {
    const trip = trips.find((t) => t.id === 'trip-07-am');
    if (!trip) return { ok: false, message: 'Active trip not found.' };

    const duplicate = attendance.some(
      (a) => a.tripId === 'trip-07-am' && a.passengerId === passengerId
    );
    if (duplicate) {
      return { ok: false, message: `${passengerName} is already marked boarded on Bus 07.` };
    }

    if (passengerType === 'student' && trip.occupiedStudentSeats >= 60) {
      return { ok: false, message: 'Student seat capacity (60/60) reached on Bus 07.' };
    }
    if (passengerType === 'faculty' && trip.occupiedFacultySeats >= 10) {
      return { ok: false, message: 'Faculty seat capacity (10/10) reached on Bus 07.' };
    }

    const newRecord: DemoAttendanceRecord = {
      id: `att-${Date.now()}`,
      tripId: 'trip-07-am',
      vehicleId: 'veh-07',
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
      id: `inc-${Date.now()}`,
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
      id: `mnt-${Date.now()}`,
      reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'open',
    };
    setMaintenanceRecords((prev) => [created, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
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
        markNotificationRead,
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

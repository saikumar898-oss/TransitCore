import { getFirestoreDb } from '../config/firebase';
import type { VehicleRecord } from '../models/fleet.model';
import type { RouteRecord, TripRecord } from '../models/routeTrip.model';

export interface RawAttendanceRecord {
  id?: string;
  tripId?: string;
  vehicleId?: string;
  passengerType?: 'student' | 'faculty';
  method?: string;
  syncStatus?: string;
  boardedAt?: string;
}

export interface RawIncidentRecord {
  id?: string;
  vehicleId?: string;
  type?: string;
  severity?: string;
  status?: string;
  reportedAt?: string;
}

export interface RawMaintenanceRecord {
  id?: string;
  vehicleId?: string;
  severity?: string;
  status?: string;
  reportedAt?: string;
}

export interface RawFeedbackRecord {
  id?: string;
  category?: string;
  status?: string;
  createdAt?: string;
}

export interface RawGpsStreamRecord {
  vehicleId?: string;
  state?: 'dual_consistent' | 'single_source' | 'location_mismatch' | 'offline';
  updatedAt?: string;
}

export interface OperationalDataset {
  vehicles: VehicleRecord[];
  routes: RouteRecord[];
  trips: TripRecord[];
  attendance: RawAttendanceRecord[];
  incidents: RawIncidentRecord[];
  maintenance: RawMaintenanceRecord[];
  feedback: RawFeedbackRecord[];
  gpsStreams: RawGpsStreamRecord[];
}

export interface IAnalyticsRepository {
  loadDataset(): Promise<OperationalDataset>;
  recordRecoveryApproval(entry: {
    affectedVehicleId: string;
    replacementVehicleId: string;
    approvedByUid: string;
    notes?: string;
    approvedAt: string;
  }): Promise<string>;
}

export class FirestoreAnalyticsRepository implements IAnalyticsRepository {
  private async safeReadCollection<T>(name: string): Promise<T[]> {
    try {
      const snap = await getFirestoreDb().collection(name).limit(500).get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
    } catch {
      return [];
    }
  }

  async loadDataset(): Promise<OperationalDataset> {
    const [vehicles, routes, trips, attendance, incidents, maintenance, feedback, gpsStreams] =
      await Promise.all([
        this.safeReadCollection<VehicleRecord>('vehicles'),
        this.safeReadCollection<RouteRecord>('routes'),
        this.safeReadCollection<TripRecord>('trips'),
        this.safeReadCollection<RawAttendanceRecord>('attendance'),
        this.safeReadCollection<RawIncidentRecord>('incidents'),
        this.safeReadCollection<RawMaintenanceRecord>('maintenance'),
        this.safeReadCollection<RawFeedbackRecord>('feedback'),
        this.safeReadCollection<RawGpsStreamRecord>('gpsStreams'),
      ]);

    return {
      vehicles,
      routes,
      trips,
      attendance,
      incidents,
      maintenance,
      feedback,
      gpsStreams,
    };
  }

  async recordRecoveryApproval(entry: {
    affectedVehicleId: string;
    replacementVehicleId: string;
    approvedByUid: string;
    notes?: string;
    approvedAt: string;
  }): Promise<string> {
    const docRef = getFirestoreDb().collection('recoveryOperations').doc();
    await docRef.set({
      recoveryId: docRef.id,
      ...entry,
      status: 'approved',
    });
    return docRef.id;
  }
}

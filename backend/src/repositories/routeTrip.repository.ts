import { getFirestoreDb } from '../config/firebase';
import type {
  AssignmentRecord,
  CreateAssignmentInput,
  CreateRouteInput,
  CreateTripInput,
  RouteRecord,
  TripRecord,
  UpdateRouteInput,
} from '../models/routeTrip.model';

export interface RouteRepository {
  listAll(): Promise<RouteRecord[]>;
  findById(routeId: string): Promise<RouteRecord | null>;
  findByCode(code: string): Promise<RouteRecord | null>;
  create(input: CreateRouteInput): Promise<RouteRecord>;
  update(routeId: string, updates: UpdateRouteInput): Promise<RouteRecord | null>;
}

export interface AssignmentRepository {
  listAll(): Promise<AssignmentRecord[]>;
  findById(assignmentId: string): Promise<AssignmentRecord | null>;
  create(input: CreateAssignmentInput): Promise<AssignmentRecord>;
}

export interface TripRepository {
  listAll(): Promise<TripRecord[]>;
  findById(tripId: string): Promise<TripRecord | null>;
  create(
    input: CreateTripInput & {
      vehicleId: string;
      routeId: string;
      driverUid: string;
      inchargeUid: string;
      shift: 'morning' | 'evening';
    }
  ): Promise<TripRecord>;
  update(tripId: string, updates: Partial<TripRecord>): Promise<TripRecord | null>;
}

export class FirestoreRouteRepository implements RouteRepository {
  private readonly collectionName = 'routes';

  async listAll(): Promise<RouteRecord[]> {
    const snap = await getFirestoreDb().collection(this.collectionName).orderBy('code', 'asc').get();
    return snap.docs.map((d) => d.data() as RouteRecord);
  }

  async findById(routeId: string): Promise<RouteRecord | null> {
    const doc = await getFirestoreDb().collection(this.collectionName).doc(routeId).get();
    return doc.exists ? (doc.data() as RouteRecord) : null;
  }

  async findByCode(code: string): Promise<RouteRecord | null> {
    const snap = await getFirestoreDb()
      .collection(this.collectionName)
      .where('code', '==', code.trim().toUpperCase())
      .limit(1)
      .get();
    return snap.empty ? null : (snap.docs[0].data() as RouteRecord);
  }

  async create(input: CreateRouteInput): Promise<RouteRecord> {
    const db = getFirestoreDb();
    const docRef = db.collection(this.collectionName).doc();
    const now = new Date().toISOString();
    const record: RouteRecord = {
      routeId: docRef.id,
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      corridor: input.corridor.trim(),
      origin: input.origin.trim(),
      destination: input.destination.trim(),
      distanceKm: input.distanceKm,
      estimatedDurationMin: input.estimatedDurationMin,
      stops: input.stops,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(record);
    return record;
  }

  async update(routeId: string, updates: UpdateRouteInput): Promise<RouteRecord | null> {
    const docRef = getFirestoreDb().collection(this.collectionName).doc(routeId);
    const snap = await docRef.get();
    if (!snap.exists) return null;
    const merged: RouteRecord = {
      ...(snap.data() as RouteRecord),
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await docRef.set(merged);
    return merged;
  }
}

export class FirestoreAssignmentRepository implements AssignmentRepository {
  private readonly collectionName = 'assignments';

  async listAll(): Promise<AssignmentRecord[]> {
    const snap = await getFirestoreDb().collection(this.collectionName).orderBy('effectiveDate', 'desc').get();
    return snap.docs.map((d) => d.data() as AssignmentRecord);
  }

  async findById(assignmentId: string): Promise<AssignmentRecord | null> {
    const doc = await getFirestoreDb().collection(this.collectionName).doc(assignmentId).get();
    return doc.exists ? (doc.data() as AssignmentRecord) : null;
  }

  async create(input: CreateAssignmentInput): Promise<AssignmentRecord> {
    const docRef = getFirestoreDb().collection(this.collectionName).doc();
    const now = new Date().toISOString();
    const record: AssignmentRecord = {
      assignmentId: docRef.id,
      vehicleId: input.vehicleId,
      routeId: input.routeId,
      driverUid: input.driverUid,
      inchargeUid: input.inchargeUid,
      effectiveDate: input.effectiveDate,
      shift: input.shift,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(record);
    return record;
  }
}

export class FirestoreTripRepository implements TripRepository {
  private readonly collectionName = 'trips';

  async listAll(): Promise<TripRecord[]> {
    const snap = await getFirestoreDb().collection(this.collectionName).orderBy('serviceDate', 'desc').get();
    return snap.docs.map((d) => d.data() as TripRecord);
  }

  async findById(tripId: string): Promise<TripRecord | null> {
    const doc = await getFirestoreDb().collection(this.collectionName).doc(tripId).get();
    return doc.exists ? (doc.data() as TripRecord) : null;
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
    const docRef = getFirestoreDb().collection(this.collectionName).doc();
    const now = new Date().toISOString();
    const record: TripRecord = {
      tripId: docRef.id,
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
    await docRef.set(record);
    return record;
  }

  async update(tripId: string, updates: Partial<TripRecord>): Promise<TripRecord | null> {
    const docRef = getFirestoreDb().collection(this.collectionName).doc(tripId);
    const snap = await docRef.get();
    if (!snap.exists) return null;
    const merged: TripRecord = {
      ...(snap.data() as TripRecord),
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await docRef.set(merged);
    return merged;
  }
}

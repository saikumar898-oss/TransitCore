import { getFirestoreDb, getRealtimeDb } from '../config/firebase';
import type { CanonicalBusLocation, TripLocationHistoryEntry } from '../models/gps.model';
import type { RouteRecord, TripRecord } from '../models/routeTrip.model';
import { evaluateDualGpsStreams } from '../services/gpsVerification.service';

export interface IGpsRepository {
  getCanonical(vehicleId: string): Promise<CanonicalBusLocation | null>;
  listAllCanonical(): Promise<CanonicalBusLocation[]>;
  saveCanonical(canonical: CanonicalBusLocation): Promise<void>;
  hasIdempotencyKey(key: string): Promise<boolean>;
  appendHistory(entry: Omit<TripLocationHistoryEntry, 'historyId'>): Promise<TripLocationHistoryEntry>;
  listHistory(tripId: string): Promise<TripLocationHistoryEntry[]>;
}

export class FirestoreGpsRepository implements IGpsRepository {
  private readonly canonicalCollection = 'gpsStreams';
  private readonly historyCollection = 'tripLocationHistory';

  async getCanonical(vehicleId: string): Promise<CanonicalBusLocation | null> {
    const doc = await getFirestoreDb().collection(this.canonicalCollection).doc(vehicleId).get();
    return doc.exists ? (doc.data() as CanonicalBusLocation) : null;
  }

  async listAllCanonical(): Promise<CanonicalBusLocation[]> {
    const snap = await getFirestoreDb().collection(this.canonicalCollection).limit(200).get();
    return snap.docs.map((d) => d.data() as CanonicalBusLocation);
  }

  async saveCanonical(canonical: CanonicalBusLocation): Promise<void> {
    const db = getFirestoreDb();
    const ref = db.collection(this.canonicalCollection).doc(canonical.vehicleId);
    // Both roles update the same document. Merge within a transaction to prevent
    // read/modify/write races, including delayed offline retries and stop events.
    const committed = await db.runTransaction(async tx => {
      const [oldDoc, tripDoc] = await Promise.all([
        tx.get(ref), tx.get(db.collection('trips').doc(canonical.tripId)),
      ]);
      const trip = tripDoc.data() as TripRecord | undefined;
      if (!trip || trip.vehicleId !== canonical.vehicleId) throw new Error('Trip scope changed.');
      const routeDoc = await tx.get(db.collection('routes').doc(trip.routeId));
      const old = oldDoc.data() as CanonicalBusLocation | undefined;
      const choose = (role: 'driverStream' | 'inchargeStream') => {
        const a = old?.tripId === canonical.tripId ? old[role] : null;
        const b = canonical[role];
        if (!a) return b;
        if (!b) return a;
        if (a.stopped && !b.stopped && Date.parse(b.capturedAt) <= Date.parse(a.serverReceivedAt)) return a;
        if (b.stopped && Date.parse(b.serverReceivedAt) >= Date.parse(a.serverReceivedAt)) return b;
        return Date.parse(a.capturedAt) >= Date.parse(b.capturedAt) ? a : b;
      };
      let next = evaluateDualGpsStreams(canonical.vehicleId, canonical.tripId,
        choose('driverStream'), choose('inchargeStream'), routeDoc.data() as RouteRecord ?? null);
      if (trip.status !== 'in_progress') next = { ...next, status: 'TRACKING_STOPPED', etaMinutes: null, etaStatus: 'insufficient_data' };
      // A late upload from a closed trip cannot replace a different active trip.
      if (old && old.tripId !== canonical.tripId && trip.status !== 'in_progress') return old;
      tx.set(ref, next);
      return next;
    });

    const rtdb = getRealtimeDb();
    if (rtdb) {
      await rtdb.ref(`liveGps/${canonical.vehicleId}`).transaction(current =>
        current && Date.parse(current.updatedAt) > Date.parse(committed.updatedAt) ? undefined : committed);
    }
  }

  async hasIdempotencyKey(key: string): Promise<boolean> {
    const snap = await getFirestoreDb()
      .collection(this.historyCollection)
      .where('idempotencyKey', '==', key)
      .limit(1)
      .get();
    return !snap.empty;
  }

  async appendHistory(
    entry: Omit<TripLocationHistoryEntry, 'historyId'>
  ): Promise<TripLocationHistoryEntry> {
    const docRef = entry.idempotencyKey
      ? getFirestoreDb().collection(this.historyCollection).doc(Buffer.from(entry.idempotencyKey).toString('base64url'))
      : getFirestoreDb().collection(this.historyCollection).doc();
    const full: TripLocationHistoryEntry = {
      historyId: docRef.id,
      ...entry,
    };
    await getFirestoreDb().runTransaction(async tx => {
      if (!(await tx.get(docRef)).exists) tx.set(docRef, Object.fromEntries(Object.entries(full).filter(([,v]) => v !== undefined)));
    });
    return full;
  }

  async listHistory(tripId: string): Promise<TripLocationHistoryEntry[]> {
    const snap = await getFirestoreDb()
      .collection(this.historyCollection)
      .where('tripId', '==', tripId)
      .orderBy('capturedAt', 'asc')
      .limit(500)
      .get();
    return snap.docs.map((d) => d.data() as TripLocationHistoryEntry);
  }
}

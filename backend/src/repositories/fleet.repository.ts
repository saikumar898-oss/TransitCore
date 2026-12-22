import type { Firestore } from 'firebase-admin/firestore';
import { getFirestoreDb } from '../config/firebase';
import type { VehicleRecord, VehicleStatus } from '../models/fleet.model';
import { HttpError } from '../utils/appError';

const VEHICLES_COLLECTION = 'vehicles';

export interface IVehicleRepository {
  listVehicles(status?: VehicleStatus): Promise<VehicleRecord[]>;
  findById(vehicleId: string): Promise<VehicleRecord | null>;
  findByRegistration(registrationNumber: string): Promise<VehicleRecord | null>;
  createVehicle(record: VehicleRecord): Promise<VehicleRecord>;
  updateVehicle(vehicleId: string, updates: Partial<VehicleRecord>): Promise<VehicleRecord>;
}

export class FirestoreVehicleRepository implements IVehicleRepository {
  private readonly db: Firestore;

  constructor(db: Firestore = getFirestoreDb()) {
    this.db = db;
  }

  async listVehicles(status?: VehicleStatus): Promise<VehicleRecord[]> {
    let query: FirebaseFirestore.Query = this.db.collection(VEHICLES_COLLECTION);
    if (status) {
      query = query.where('status', '==', status);
    }
    const snap = await query.get();
    return snap.docs
      .map((d) => d.data() as VehicleRecord)
      .sort((a, b) => a.busNumber.localeCompare(b.busNumber));
  }

  async findById(vehicleId: string): Promise<VehicleRecord | null> {
    const snap = await this.db.collection(VEHICLES_COLLECTION).doc(vehicleId).get();
    if (!snap.exists) return null;
    return snap.data() as VehicleRecord;
  }

  async findByRegistration(registrationNumber: string): Promise<VehicleRecord | null> {
    const normalized = registrationNumber.trim().toUpperCase();
    const snap = await this.db
      .collection(VEHICLES_COLLECTION)
      .where('registrationNumber', '==', normalized)
      .limit(1)
      .get();
    if (snap.empty) return null;
    return snap.docs[0].data() as VehicleRecord;
  }

  async createVehicle(record: VehicleRecord): Promise<VehicleRecord> {
    const docRef = this.db.collection(VEHICLES_COLLECTION).doc(record.vehicleId);

    await this.db.runTransaction(async (tx) => {
      const existingDoc = await tx.get(docRef);
      if (existingDoc.exists) {
        throw new HttpError(
          409,
          'VEHICLE_ALREADY_EXISTS',
          `Vehicle "${record.vehicleId}" already exists.`
        );
      }

      const dupReg = await tx.get(
        this.db
          .collection(VEHICLES_COLLECTION)
          .where('registrationNumber', '==', record.registrationNumber)
          .limit(1)
      );
      if (!dupReg.empty) {
        throw new HttpError(
          409,
          'REGISTRATION_EXISTS',
          `Registration "${record.registrationNumber}" is already registered.`
        );
      }

      tx.set(docRef, record);
    });

    return record;
  }

  async updateVehicle(
    vehicleId: string,
    updates: Partial<VehicleRecord>
  ): Promise<VehicleRecord> {
    const docRef = this.db.collection(VEHICLES_COLLECTION).doc(vehicleId);

    return this.db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists) {
        throw new HttpError(404, 'VEHICLE_NOT_FOUND', 'Vehicle not found.');
      }

      const current = snap.data() as VehicleRecord;
      const merged: VehicleRecord = { ...current, ...updates };
      tx.set(docRef, merged);
      return merged;
    });
  }
}

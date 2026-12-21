import type { Firestore } from 'firebase-admin/firestore';
import { getFirestoreDb } from '../config/firebase';
import type {
  InstitutionalUserRecord,
  UserFilterQuery,
  UserRole,
  UserStatus,
} from '../models/user.model';
import { HttpError } from '../utils/appError';

const USERS_COLLECTION = 'users';
const INSTITUTIONAL_IDS_COLLECTION = 'institutionalIds';

export interface IUserRepository {
  findByUid(uid: string): Promise<InstitutionalUserRecord | null>;
  findByInstitutionalId(normalizedId: string): Promise<InstitutionalUserRecord | null>;
  listUsers(filters: UserFilterQuery): Promise<InstitutionalUserRecord[]>;
  createUserWithUniqueId(record: InstitutionalUserRecord): Promise<InstitutionalUserRecord>;
  updateUser(
    uid: string,
    updates: Partial<InstitutionalUserRecord>,
    previousInstitutionalId?: string
  ): Promise<InstitutionalUserRecord>;
  updateStatus(uid: string, status: UserStatus, updatedAt: string): Promise<InstitutionalUserRecord>;
  hasAnyUserWithRole(role: UserRole): Promise<boolean>;
}

export class FirestoreUserRepository implements IUserRepository {
  private readonly db: Firestore;

  constructor(db: Firestore = getFirestoreDb()) {
    this.db = db;
  }

  async findByUid(uid: string): Promise<InstitutionalUserRecord | null> {
    const snap = await this.db.collection(USERS_COLLECTION).doc(uid).get();
    if (!snap.exists) return null;
    return snap.data() as InstitutionalUserRecord;
  }

  async findByInstitutionalId(normalizedId: string): Promise<InstitutionalUserRecord | null> {
    const indexSnap = await this.db
      .collection(INSTITUTIONAL_IDS_COLLECTION)
      .doc(normalizedId)
      .get();
    if (!indexSnap.exists) return null;
    const { uid } = indexSnap.data() as { uid: string };
    return this.findByUid(uid);
  }

  async listUsers(filters: UserFilterQuery): Promise<InstitutionalUserRecord[]> {
    let query: FirebaseFirestore.Query = this.db.collection(USERS_COLLECTION);
    if (filters.role) {
      query = query.where('role', '==', filters.role);
    }
    if (filters.status) {
      query = query.where('status', '==', filters.status);
    }

    const snap = await query.get();
    let records = snap.docs.map((d) => d.data() as InstitutionalUserRecord);

    if (filters.search) {
      const q = filters.search.trim().toLowerCase();
      records = records.filter(
        (u) =>
          u.displayName.toLowerCase().includes(q) ||
          u.institutionalId.toLowerCase().includes(q) ||
          u.authEmail.toLowerCase().includes(q)
      );
    }

    return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createUserWithUniqueId(
    record: InstitutionalUserRecord
  ): Promise<InstitutionalUserRecord> {
    const userRef = this.db.collection(USERS_COLLECTION).doc(record.uid);
    const idIndexRef = this.db
      .collection(INSTITUTIONAL_IDS_COLLECTION)
      .doc(record.institutionalId);

    await this.db.runTransaction(async (tx) => {
      const existingId = await tx.get(idIndexRef);
      if (existingId.exists) {
        throw new HttpError(
          409,
          'INSTITUTIONAL_ID_EXISTS',
          `Institutional ID "${record.institutionalId}" is already registered.`
        );
      }

      const existingUid = await tx.get(userRef);
      if (existingUid.exists) {
        throw new HttpError(409, 'USER_ALREADY_EXISTS', 'User record already exists.');
      }

      tx.set(idIndexRef, {
        uid: record.uid,
        institutionalId: record.institutionalId,
        createdAt: record.createdAt,
      });
      tx.set(userRef, record);
    });

    return record;
  }

  async updateUser(
    uid: string,
    updates: Partial<InstitutionalUserRecord>,
    previousInstitutionalId?: string
  ): Promise<InstitutionalUserRecord> {
    const userRef = this.db.collection(USERS_COLLECTION).doc(uid);

    const updated = await this.db.runTransaction(async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists) {
        throw new HttpError(404, 'USER_NOT_FOUND', 'User record not found.');
      }

      const current = snap.data() as InstitutionalUserRecord;
      const nextInstitutionalId = updates.institutionalId;

      if (nextInstitutionalId && nextInstitutionalId !== current.institutionalId) {
        const nextIndexRef = this.db
          .collection(INSTITUTIONAL_IDS_COLLECTION)
          .doc(nextInstitutionalId);
        const nextIndexSnap = await tx.get(nextIndexRef);
        if (nextIndexSnap.exists) {
          throw new HttpError(
            409,
            'INSTITUTIONAL_ID_EXISTS',
            `Institutional ID "${nextInstitutionalId}" is already registered.`
          );
        }

        const prevId = previousInstitutionalId ?? current.institutionalId;
        tx.delete(this.db.collection(INSTITUTIONAL_IDS_COLLECTION).doc(prevId));
        tx.set(nextIndexRef, {
          uid,
          institutionalId: nextInstitutionalId,
          createdAt: current.createdAt,
        });
      }

      const merged: InstitutionalUserRecord = { ...current, ...updates };
      tx.set(userRef, merged);
      return merged;
    });

    return updated;
  }

  async updateStatus(
    uid: string,
    status: UserStatus,
    updatedAt: string
  ): Promise<InstitutionalUserRecord> {
    return this.updateUser(uid, { status, updatedAt });
  }

  async hasAnyUserWithRole(role: UserRole): Promise<boolean> {
    const snap = await this.db
      .collection(USERS_COLLECTION)
      .where('role', '==', role)
      .limit(1)
      .get();
    return !snap.empty;
  }
}

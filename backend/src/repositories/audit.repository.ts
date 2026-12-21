import type { Firestore } from 'firebase-admin/firestore';
import { getFirestoreDb } from '../config/firebase';
import type { AuditLogRecord } from '../models/audit.model';

const AUDIT_COLLECTION = 'auditLogs';

export interface IAuditRepository {
  record(entry: AuditLogRecord): Promise<string>;
}

export class FirestoreAuditRepository implements IAuditRepository {
  private readonly db: Firestore;

  constructor(db: Firestore = getFirestoreDb()) {
    this.db = db;
  }

  async record(entry: AuditLogRecord): Promise<string> {
    const docRef = this.db.collection(AUDIT_COLLECTION).doc();
    const payload: AuditLogRecord = {
      ...entry,
      logId: docRef.id,
    };
    await docRef.set(payload);
    return docRef.id;
  }
}

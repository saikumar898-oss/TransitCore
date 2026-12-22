export interface QueuedGpsPing {
  ownerUid: string;
  idempotencyKey: string;
  vehicleId: string;
  tripId: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedKmh: number | null;
  headingDeg: number | null;
  capturedAt: string;
}

const DB_NAME = 'transitcore_gps_db';
const DB_VERSION = 1;
const STORE_NAME = 'pending_pings';

function openGpsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'idempotencyKey' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function enqueueGpsPing(ping: QueuedGpsPing): Promise<void> {
  const db = await openGpsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(ping);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onabort = tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to queue GPS ping.'));
    };
  });
}

export async function listPendingGpsPings(): Promise<QueuedGpsPing[]> {
    const db = await openGpsDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        db.close();
        const items = (req.result as QueuedGpsPing[]).sort(
          (a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt)
        );
        resolve(items);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to read queued GPS pings.'));
      };
    });
}

export async function removeSyncedGpsPings(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const db = await openGpsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    keys.forEach((key) => store.delete(key));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onabort = tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to clear synced GPS pings.'));
    };
  });
}

export async function countPendingGpsPings(): Promise<number> {
  const items = await listPendingGpsPings();
  return items.length;
}

import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getDatabase, type Database } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim() || '',
};

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDatabase: Database | null = null;

/**
 * Returns true when the required VITE_FIREBASE_* environment variables are populated.
 */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      Boolean(firebaseConfig.databaseURL)
  );
}

/**
 * Returns the singleton Firebase Client Auth instance.
 * Throws if VITE_FIREBASE_* variables are not configured.
 */
export function getFirebaseClientAuth(): Auth {
  if (cachedAuth) return cachedAuth;

  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase Client SDK is not configured. Populate VITE_FIREBASE_* variables in frontend/.env.'
    );
  }

  if (!cachedApp) {
    const existing = getApps();
    cachedApp = existing.length > 0 ? existing[0] : initializeApp(firebaseConfig);
  }

  cachedAuth = getAuth(cachedApp);
  return cachedAuth;
}

export function getFirebaseClientDatabase(): Database {
  if (cachedDatabase) return cachedDatabase;
  getFirebaseClientAuth();
  cachedDatabase = getDatabase(cachedApp!);
  return cachedDatabase;
}

import { applicationDefault, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { env } from './env';

let cachedApp: App | null = null;

/**
 * Returns the singleton Firebase Admin App initialized with applicationDefault().
 */
export function getFirebaseApp(): App {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }

  cachedApp = initializeApp({
    credential: applicationDefault(),
    projectId: env.firebaseProjectId,
  });

  if (env.nodeEnv === 'development') {
    console.info(
      `[Firebase Admin] Initialized for project "${env.firebaseProjectId}" (credentialsConfigured=${env.hasGoogleCredentialsPath})`
    );
  }

  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export function getFirestoreDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

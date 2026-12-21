import dotenv from 'dotenv';

dotenv.config();

const parsedPort = Number(process.env.PORT || 5000);
if (Number.isNaN(parsedPort) || parsedPort <= 0) {
  throw new Error('Invalid PORT environment variable.');
}

const firebaseProjectId = (process.env.FIREBASE_PROJECT_ID || 'transitcore-717e5').trim();
if (!firebaseProjectId) {
  throw new Error('FIREBASE_PROJECT_ID environment variable is required.');
}

const institutionalEmailDomain = (
  process.env.INSTITUTIONAL_EMAIL_DOMAIN || 'transitcore.campus.edu'
).trim().toLowerCase();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsedPort,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  firebaseProjectId,
  institutionalEmailDomain,
  hasGoogleCredentialsPath: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS),
} as const;

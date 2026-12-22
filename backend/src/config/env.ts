import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const backendEnvPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(backendEnvPath)) {
  const parsed = dotenv.parse(fs.readFileSync(backendEnvPath));
  for (const [key, value] of Object.entries(parsed)) {
    // Prefer non-empty values in backend/.env over stale OS-level environment variables
    // (such as an unrelated GOOGLE_APPLICATION_CREDENTIALS), while preserving shell vars
    // when a key in .env is left blank.
    if (value.trim().length > 0) {
      process.env[key] = value;
    }
  }
}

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

const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
if (
  process.env.NODE_ENV !== 'test' &&
  credentialsPath &&
  !fs.existsSync(credentialsPath)
) {
  console.warn(
    '[TransitCore Config] GOOGLE_APPLICATION_CREDENTIALS is set, but the target file was not found.'
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsedPort,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  firebaseProjectId,
  firebaseDatabaseUrl: process.env.FIREBASE_DATABASE_URL?.trim() || '',
  institutionalEmailDomain,
  hasGoogleCredentialsPath: Boolean(credentialsPath),
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
} as const;

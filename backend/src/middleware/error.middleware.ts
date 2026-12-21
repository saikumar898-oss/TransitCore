import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/appError';

interface FirebaseLikeError extends Error {
  code?: string;
  statusCode?: number;
}

const FIREBASE_ERROR_MAP: Record<string, { status: number; code: string; message: string }> = {
  'auth/id-token-expired': {
    status: 401,
    code: 'TOKEN_EXPIRED',
    message: 'Firebase ID token has expired. Please sign in again.',
  },
  'auth/id-token-revoked': {
    status: 401,
    code: 'TOKEN_REVOKED',
    message: 'Session has been revoked. Please sign in again.',
  },
  'auth/argument-error': {
    status: 401,
    code: 'INVALID_AUTH_TOKEN',
    message: 'Malformed authentication token.',
  },
  'auth/user-disabled': {
    status: 403,
    code: 'ACCOUNT_INACTIVE',
    message: 'This institutional account is disabled.',
  },
  'auth/email-already-exists': {
    status: 409,
    code: 'EMAIL_ALREADY_EXISTS',
    message: 'An account with this institutional login email already exists.',
  },
  'auth/invalid-password': {
    status: 400,
    code: 'WEAK_PASSWORD',
    message: 'Password must be at least 6 characters.',
  },
};

/**
 * Centralized Express error handler producing consistent API error responses.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      status: 'error',
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  const fbErr = err as FirebaseLikeError;
  if (fbErr.code && FIREBASE_ERROR_MAP[fbErr.code]) {
    const mapped = FIREBASE_ERROR_MAP[fbErr.code];
    res.status(mapped.status).json({
      status: 'error',
      code: mapped.code,
      message: mapped.message,
    });
    return;
  }

  const statusCode = fbErr.statusCode ?? 500;
  res.status(statusCode).json({
    status: 'error',
    code: 'INTERNAL_SERVER_ERROR',
    message: statusCode === 500 ? 'Internal server error' : err.message,
  });
};

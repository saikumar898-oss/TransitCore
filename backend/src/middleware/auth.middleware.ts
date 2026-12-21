import { NextFunction, Request, Response } from 'express';
import { getFirebaseAuth } from '../config/firebase';
import type { InstitutionalUserRecord, UserRole } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { HttpError } from '../utils/appError';

export interface TokenVerifier {
  verifyIdToken(token: string, checkRevoked?: boolean): Promise<{ uid: string }>;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: InstitutionalUserRecord;
    }
  }
}

/**
 * Creates middleware that verifies the Firebase ID token and resolves the active Firestore user record.
 */
export function createRequireAuth(
  tokenVerifier?: TokenVerifier,
  authService: AuthService = new AuthService()
) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const header = req.headers.authorization;
      if (!header || !header.startsWith('Bearer ')) {
        throw new HttpError(
          401,
          'MISSING_AUTH_TOKEN',
          'Authorization Bearer token is required.'
        );
      }

      const idToken = header.slice('Bearer '.length).trim();
      if (!idToken) {
        throw new HttpError(401, 'INVALID_AUTH_TOKEN', 'Authorization token is empty.');
      }

      const verifier = tokenVerifier ?? getFirebaseAuth();
      const decoded = await verifier.verifyIdToken(idToken, true);
      const userRecord = await authService.resolveAuthenticatedUser(decoded.uid);

      req.authUser = userRecord;
      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Enforces role-based access control using the backend-verified user record.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new HttpError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      next(
        new HttpError(
          403,
          'FORBIDDEN_ROLE',
          'You do not have permission to perform this action.'
        )
      );
      return;
    }

    next();
  };
}

export const requireAuth = createRequireAuth();

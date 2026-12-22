import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseClientAuth, isFirebaseConfigured } from '../config/firebase';
import { apiClient, ApiError, isMockApiEnabled } from './apiClient';
import { API_ENDPOINTS } from './endpoints';
import type { AuthUser, UserRole } from '../types/auth';

interface BackendUserPayload {
  uid: string;
  institutionalId: string;
  authEmail?: string;
  email?: string;
  displayName: string;
  role: UserRole;
  status?: 'active' | 'inactive';
  passengerCategory?: 'student' | 'faculty';
  department?: string;
  phone?: string;
  assignedVehicleId?: string;
}

interface BackendAuthMeEnvelope {
  status: 'success';
  data: {
    user: BackendUserPayload;
    portalRedirect: string;
  };
}

export interface VerifiedSession {
  user: AuthUser;
  portalRedirect: string;
}

export interface PasswordResetRequestPayload {
  email: string;
}

function normalizeAuthUser(raw: BackendUserPayload): AuthUser {
  const resolvedEmail = raw.authEmail ?? raw.email ?? '';
  return {
    uid: raw.uid,
    institutionalId: raw.institutionalId,
    email: resolvedEmail,
    authEmail: raw.authEmail,
    displayName: raw.displayName,
    role: raw.role,
    status: raw.status,
    passengerCategory: raw.passengerCategory,
    department: raw.department,
    phone: raw.phone,
    assignedVehicleId: raw.assignedVehicleId,
  };
}

/**
 * Authentication API service aligned with backend/docs/API_CONTRACT.md.
 */
export const authService = {
  /**
   * Calls GET /api/auth/me with the Firebase ID token to retrieve the
   * backend-verified institutional profile and authoritative portal redirect.
   */
  async getCurrentUser(explicitToken?: string): Promise<VerifiedSession | null> {
    if (isMockApiEnabled()) {
      return null;
    }

    const response = await apiClient.get<BackendAuthMeEnvelope>(
      API_ENDPOINTS.auth.me,
      explicitToken
        ? {
            skipAuth: true,
            headers: {
              Authorization: `Bearer ${explicitToken}`,
            },
          }
        : undefined
    );

    if (!response?.data?.user || !response?.data?.portalRedirect) {
      throw new ApiError('Unexpected authentication response from server.', 502, 'INVALID_AUTH_RESPONSE');
    }

    return {
      user: normalizeAuthUser(response.data.user),
      portalRedirect: response.data.portalRedirect,
    };
  },

  async requestPasswordReset(payload: PasswordResetRequestPayload): Promise<void> {
    if (isMockApiEnabled() || !isFirebaseConfigured()) {
      throw new ApiError(
        'Password reset requires live Firebase Authentication configuration.',
        501,
        'AUTH_NOT_CONFIGURED'
      );
    }
    const auth = getFirebaseClientAuth();
    await sendPasswordResetEmail(auth, payload.email.trim());
  },
};
